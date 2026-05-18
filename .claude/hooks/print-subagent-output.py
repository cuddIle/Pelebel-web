#!/usr/bin/env python3
"""
PostToolUse hook for Task tool - prints subagent JSON outputs to console.
"""

import json
import sys
import re
from typing import List, Tuple

from hooks_utils import hooks_active


def extract_json_outputs(text: str) -> List[Tuple[str, str]]:
    """Extract all JSON outputs from subagent response."""
    patterns = [
        ("WORKFLOW_DECISION", r'WORKFLOW_DECISION_JSON\s*=\s*(\{[^}]+\})'),
        ("TEST_PLAN", r'TEST_PLAN_JSON\s*=\s*(\{.+\})'),
        ("QA_REPORT", r'QA_REPORT_JSON\s*=\s*(\{.+\})'),
        ("QUALITY_AUDIT", r'QUALITY_AUDIT_JSON\s*=\s*(\{.+\})'),
        ("GOVERNOR_REPORT", r'GOVERNOR_REPORT_JSON\s*=\s*(\{.+\})'),
    ]

    results = []
    for name, pattern in patterns:
        match = re.search(pattern, text, re.DOTALL)
        if match:
            try:
                json_str = match.group(1)
                # Try to parse to validate
                parsed = json.loads(json_str)
                # Pretty print
                pretty = json.dumps(parsed, indent=2, ensure_ascii=False)
                results.append((name, pretty))
            except json.JSONDecodeError:
                # If can't parse, show raw
                results.append((name, match.group(1)))

    return results

def main():
    if not hooks_active():
        return

    # Read hook input from stdin
    try:
        hook_input = json.load(sys.stdin)
    except json.JSONDecodeError:
        return

    # Get the tool result
    tool_result = hook_input.get("tool_result", "")
    if not tool_result:
        return

    # Extract and print JSON outputs
    outputs = extract_json_outputs(tool_result)

    if outputs:
        print("\n" + "=" * 60, file=sys.stderr)
        print("SUBAGENT OUTPUT:", file=sys.stderr)
        print("=" * 60, file=sys.stderr)
        for name, json_str in outputs:
            print(f"\n{name}:", file=sys.stderr)
            print(json_str, file=sys.stderr)
        print("=" * 60 + "\n", file=sys.stderr)

if __name__ == "__main__":
    main()
