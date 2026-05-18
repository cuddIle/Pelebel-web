"""Shared utilities for Claude hooks."""
import os


def hooks_active() -> bool:
    """Check if hooks are currently activated via /hooks-on command."""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    claude_dir = os.path.dirname(script_dir)  # .claude/hooks -> .claude
    flag_file = os.path.join(claude_dir, '.hooks-active')
    return os.path.exists(flag_file)
