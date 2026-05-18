#!/usr/bin/env python3
"""
Stop Hook: Quality gate before allowing conversation to end

Supports workflow levels via workflow-gatekeeper:
- LEVEL_NONE: No workflow needed (questions, docs, .claude/ changes)
- LEVEL_MINIMAL: Quick check only
- LEVEL_STANDARD: quality-auditor + code-governor
- LEVEL_FULL: All subagents including manual-qa-runner and quality-auditor

Exit codes:
- 0: Allow stop
- 2: Block stop (workflow incomplete)
"""

import json
import re
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from hooks_utils import hooks_active


MIN_MCP_CALLS_PER_PHASE = 5  # Minimum Chrome MCP calls per QA run
MIN_FILES_ANALYZED = 1  # Workflow gatekeeper must analyze at least 1 file


def parse_json_from_text(text: str, prefix: str) -> Optional[Dict]:
    """Extract and parse JSON from text with given prefix (handles escaped JSON too)."""
    if prefix not in text:
        return None

    try:
        start_idx = text.index(prefix) + len(prefix)
        remaining = text[start_idx:].strip()

        # Unescape if needed (handles JSON inside JSON strings)
        unescaped = remaining.replace('\\"', '"').replace("\\'", "'")

        if not unescaped.startswith('{'):
            return None

        depth = 0
        end_idx = 0
        for i, char in enumerate(unescaped):
            if char == '{':
                depth += 1
            elif char == '}':
                depth -= 1
                if depth == 0:
                    end_idx = i + 1
                    break

        if end_idx > 0:
            json_str = unescaped[:end_idx]
            return json.loads(json_str)
    except (ValueError, json.JSONDecodeError):
        pass
    return None


def read_jsonl_transcript(transcript_path: str) -> List[Dict]:
    """Read JSONL transcript file and return list of events."""
    events = []
    try:
        with open(transcript_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line:
                    try:
                        event = json.loads(line)
                        events.append(event)
                    except json.JSONDecodeError:
                        continue
    except (FileNotFoundError, IOError):
        pass
    return events


def extract_assistant_text(events: List[Dict]) -> str:
    """Extract text content ONLY from assistant messages."""
    text_parts = []
    for event in events:
        event_type = event.get('type', '')
        if event_type != 'assistant':
            continue

        if 'message' in event:
            msg = event['message']
            if isinstance(msg, dict) and msg.get('role') == 'assistant':
                content = msg.get('content', '')
                if isinstance(content, str):
                    if not content.strip().startswith('```'):
                        text_parts.append(content)
                elif isinstance(content, list):
                    for item in content:
                        if isinstance(item, dict):
                            text = item.get('text', '')
                            if text and not text.strip().startswith('```'):
                                text_parts.append(text)

    return '\n'.join(text_parts)


def find_last_code_change_index(events: List[Dict]) -> int:
    """Find the index of the last Write or Edit tool call (excluding .claude/)."""
    last_idx = -1
    for i, event in enumerate(events):
        event_str = json.dumps(event)
        if ('"Write"' in event_str or '"Edit"' in event_str) and \
           ('tool' in event_str.lower() or 'invoke' in event_str.lower()):
            if '.claude/' in event_str or '.claude\\\\' in event_str:
                continue
            last_idx = i
    return last_idx


def check_subagent_calls(events: List[Dict], start_idx: int) -> Dict:
    """Check which subagents were actually called via Task tool."""
    called = {
        'workflow-gatekeeper': False,
        'test-designer': False,
        'manual-qa-runner-pre': False,
        'manual-qa-runner-post': False,
        'quality-auditor': False,
        'code-governor': False
    }

    qa_count = 0
    for event in events[start_idx:]:
        event_str = json.dumps(event)

        if '"Task"' in event_str or 'subagent_type' in event_str:
            if 'workflow-gatekeeper' in event_str:
                called['workflow-gatekeeper'] = True
            if 'test-designer' in event_str:
                called['test-designer'] = True
            if 'manual-qa-runner' in event_str:
                qa_count += 1
                if qa_count == 1:
                    called['manual-qa-runner-pre'] = True
                elif qa_count >= 2:
                    called['manual-qa-runner-post'] = True
            if 'quality-auditor' in event_str:
                called['quality-auditor'] = True
            if 'code-governor' in event_str:
                called['code-governor'] = True

    return called


def get_workflow_decision(events: List[Dict], start_idx: int) -> Optional[Dict]:
    """Extract WORKFLOW_DECISION_JSON from any event (including subagent results)."""
    for event in events[start_idx:]:
        event_str = json.dumps(event)
        if 'WORKFLOW_DECISION_JSON=' not in event_str:
            continue

        idx = event_str.find('WORKFLOW_DECISION_JSON=')
        after_prefix = event_str[idx + len('WORKFLOW_DECISION_JSON='):]

        # Unescape if needed (handles both escaped and non-escaped)
        unescaped = after_prefix.replace('\\"', '"').replace("\\'", "'")

        # Find the JSON object
        if not unescaped.startswith('{'):
            continue

        depth = 0
        end_idx = 0
        for i, char in enumerate(unescaped):
            if char == '{':
                depth += 1
            elif char == '}':
                depth -= 1
                if depth == 0:
                    end_idx = i + 1
                    break

        if end_idx > 0:
            try:
                return json.loads(unescaped[:end_idx])
            except json.JSONDecodeError:
                pass

    return None


def validate_workflow(events: List[Dict]) -> Tuple[bool, str]:
    """Validate workflow based on gatekeeper decision."""
    last_code_idx = find_last_code_change_index(events)

    if last_code_idx == -1:
        return True, ""

    subagent_calls = check_subagent_calls(events, last_code_idx)
    after_code_events = events[last_code_idx:]
    after_code_text = extract_assistant_text(after_code_events)

    # Check for workflow decision from gatekeeper (search in all events, not just text)
    workflow_decision = get_workflow_decision(events, last_code_idx)

    # If no gatekeeper called, require it first
    if not subagent_calls['workflow-gatekeeper'] and not workflow_decision:
        return False, "SUBAGENT workflow-gatekeeper - Must be called FIRST to determine workflow level"

    # Get the workflow level
    level = "LEVEL_FULL"  # Default to full if no decision
    if workflow_decision:
        level = workflow_decision.get('level', 'LEVEL_FULL')

        # Validate that gatekeeper actually analyzed files (unless LEVEL_NONE)
        files_analyzed = workflow_decision.get('files_analyzed', [])
        if level not in ["LEVEL_NONE"] and len(files_analyzed) < MIN_FILES_ANALYZED:
            return False, f"WORKFLOW_DECISION_JSON - files_analyzed is empty. Gatekeeper must actually read files before deciding."

    # LEVEL_NONE - No workflow needed
    if level == "LEVEL_NONE":
        return True, ""

    # LEVEL_MINIMAL - Just gatekeeper is enough
    if level == "LEVEL_MINIMAL":
        return True, ""

    # Helper to search in all events (handles escaped JSON from subagents)
    def find_json_in_events(prefix: str) -> Optional[Dict]:
        for event in after_code_events:
            event_str = json.dumps(event)
            if prefix in event_str:
                result = parse_json_from_text(event_str, prefix)
                if result:
                    return result
        return None

    def find_all_json_in_events(prefix: str) -> List[Dict]:
        results = []
        for event in after_code_events:
            event_str = json.dumps(event)
            if prefix in event_str:
                result = parse_json_from_text(event_str, prefix)
                if result and result not in results:
                    results.append(result)
        return results

    # Extract JSON outputs from all events
    test_plan = find_json_in_events('TEST_PLAN_JSON=')
    test_plan_found = test_plan is not None
    quality_audit = find_json_in_events('QUALITY_AUDIT_JSON=')
    governor_report = find_json_in_events('GOVERNOR_REPORT_JSON=')

    pre_governor_qa = None
    post_governor_qa = None
    qa_reports = find_all_json_in_events('QA_REPORT_JSON=')
    for qa_report in qa_reports:
        phase = qa_report.get('phase', '')
        if phase == 'pre_governor':
            pre_governor_qa = qa_report
        elif phase == 'post_governor':
            post_governor_qa = qa_report

    missing = []

    # LEVEL_STANDARD - quality-auditor + code-governor
    if level == "LEVEL_STANDARD":
        # Quality auditor check (runs before code-governor)
        if not subagent_calls['quality-auditor']:
            missing.append("SUBAGENT quality-auditor - Must be called via Task tool")
        if quality_audit is None:
            missing.append("QUALITY_AUDIT_JSON - Quality audit not performed")
        elif not quality_audit.get('overall_passed'):
            missing.append("QUALITY_AUDIT_JSON - overall_passed is false. Fix issues before proceeding.")

        # Code governor check
        if not subagent_calls['code-governor']:
            missing.append("SUBAGENT code-governor - Must be called via Task tool")
        if governor_report is None:
            missing.append("GOVERNOR_REPORT_JSON - Code governor review not performed")
        elif not governor_report.get('changes'):
            missing.append("GOVERNOR_REPORT_JSON - changes object is missing. Governor must report what was reviewed.")
        elif not all([governor_report.get('skills_enforced'),
                      governor_report.get('shortened'),
                      governor_report.get('cleanup_done')]):
            missing.append("GOVERNOR_REPORT_JSON - All fields must be true")

    # LEVEL_FULL - All subagents
    elif level == "LEVEL_FULL":
        if not subagent_calls['test-designer']:
            missing.append("SUBAGENT test-designer - Must be called via Task tool")
        if not subagent_calls['manual-qa-runner-pre']:
            missing.append("SUBAGENT manual-qa-runner (1st call) - Must be called via Task tool")
        if not subagent_calls['quality-auditor']:
            missing.append("SUBAGENT quality-auditor - Must be called via Task tool")
        if not subagent_calls['code-governor']:
            missing.append("SUBAGENT code-governor - Must be called via Task tool")
        if not subagent_calls['manual-qa-runner-post']:
            missing.append("SUBAGENT manual-qa-runner (2nd call) - Must be called via Task tool")

        if not test_plan_found:
            missing.append("TEST_PLAN_JSON - No test plan was designed")
        elif not test_plan.get('test_cases') or len(test_plan.get('test_cases', [])) == 0:
            missing.append("TEST_PLAN_JSON - test_cases array is empty. Designer must create actual test cases.")

        if pre_governor_qa is None:
            missing.append("QA_REPORT_JSON (pre_governor) - First QA run not performed")
        elif not pre_governor_qa.get('test_results') or len(pre_governor_qa.get('test_results', [])) == 0:
            missing.append("QA_REPORT_JSON (pre_governor) - test_results array is empty. QA must actually test each case.")
        elif pre_governor_qa.get('result') != 'PASS':
            missing.append(f"QA_REPORT_JSON (pre_governor) - Result was '{pre_governor_qa.get('result')}', expected 'PASS'")
        elif pre_governor_qa.get('mcp_call_count', 0) < MIN_MCP_CALLS_PER_PHASE:
            missing.append(f"QA_REPORT_JSON (pre_governor) - Insufficient MCP calls ({pre_governor_qa.get('mcp_call_count', 0)} < {MIN_MCP_CALLS_PER_PHASE}). QA must actually use Chrome MCP tools.")

        # Quality auditor check (runs after pre_governor QA, before code-governor)
        if quality_audit is None:
            missing.append("QUALITY_AUDIT_JSON - Quality audit not performed")
        elif not quality_audit.get('overall_passed'):
            missing.append("QUALITY_AUDIT_JSON - overall_passed is false. Fix issues before proceeding.")

        if governor_report is None:
            missing.append("GOVERNOR_REPORT_JSON - Code governor review not performed")
        elif not governor_report.get('changes'):
            missing.append("GOVERNOR_REPORT_JSON - changes object is missing. Governor must report what was reviewed.")
        elif not all([governor_report.get('skills_enforced'),
                      governor_report.get('shortened'),
                      governor_report.get('cleanup_done')]):
            missing.append("GOVERNOR_REPORT_JSON - All fields must be true")

        if post_governor_qa is None:
            missing.append("QA_REPORT_JSON (post_governor) - Second QA run not performed")
        elif not post_governor_qa.get('test_results') or len(post_governor_qa.get('test_results', [])) == 0:
            missing.append("QA_REPORT_JSON (post_governor) - test_results array is empty. QA must actually test each case.")
        elif post_governor_qa.get('result') != 'PASS':
            missing.append(f"QA_REPORT_JSON (post_governor) - Result was '{post_governor_qa.get('result')}', expected 'PASS'")
        elif post_governor_qa.get('mcp_call_count', 0) < MIN_MCP_CALLS_PER_PHASE:
            missing.append(f"QA_REPORT_JSON (post_governor) - Insufficient MCP calls ({post_governor_qa.get('mcp_call_count', 0)} < {MIN_MCP_CALLS_PER_PHASE}). QA must actually use Chrome MCP tools.")

    if missing:
        return False, "\n".join(missing)

    return True, ""


def main():
    if not hooks_active():
        sys.exit(0)

    try:
        input_data = json.load(sys.stdin)
    except json.JSONDecodeError:
        sys.exit(0)

    if input_data.get('stop_hook_active'):
        sys.exit(0)

    transcript_path = input_data.get('transcript_path', '')
    if not transcript_path:
        sys.exit(0)

    events = read_jsonl_transcript(transcript_path)
    if not events:
        sys.exit(0)

    is_valid, error_message = validate_workflow(events)

    if not is_valid:
        separator = "=" * 60
        lines = [
            separator,
            "STOP BLOCKED: Workflow incomplete!",
            separator,
            "",
            "After code changes, call workflow-gatekeeper FIRST:",
            "  Task(subagent_type='workflow-gatekeeper')",
            "",
            "Based on the level it returns:",
            "  LEVEL_NONE    -> No further action needed",
            "  LEVEL_MINIMAL -> No further action needed",
            "  LEVEL_STANDARD-> quality-auditor + code-governor",
            "  LEVEL_FULL    -> All subagents (test/QA/quality-auditor/governor/QA)",
            "",
            "Missing or invalid:",
            error_message,
            "",
            "Call the missing subagents before finishing.",
            separator
        ]
        sys.stderr.write("\n".join(lines) + "\n")
        sys.stderr.flush()
        sys.exit(2)

    sys.exit(0)


if __name__ == '__main__':
    main()
