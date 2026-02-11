from typing import Optional, List


# T004: Constants
GREETINGS = frozenset({
    "hello", "hi", "hey", "greetings", "good morning",
    "good afternoon", "good evening", "howdy", "yo", "sup", "what's up"
})

TOOL_TITLE_MAP = {
    "create_task": None,  # Dynamic — use task title from arguments
    "list_tasks": "View Tasks",
    "toggle_task": "Complete Task",
    "update_task": "Update Task",
    "delete_task": "Delete Task",
}


# T004: Helper functions
def is_greeting(message: str) -> bool:
    """Check if a message is a greeting (case-insensitive, punctuation-stripped)."""
    normalized = message.lower().strip().rstrip("!?.")
    return normalized in GREETINGS


def truncate_title(title: str, max_length: int = 50) -> str:
    """Truncate title at word boundary, max 50 characters."""
    if len(title) <= max_length:
        return title
    # Find the last space at or before max_length
    last_space = title.rfind(" ", 0, max_length + 1)
    if last_space == -1:
        return title[:max_length]
    return title[:last_space]


# T005: Title derivation functions
def derive_title_from_tool_calls(tool_calls: List[dict]) -> Optional[str]:
    """Rule 1: Derive title from tool call context."""
    if not tool_calls:
        return None
    first_call = tool_calls[0]
    tool_name = first_call.get("tool_name", "")
    if tool_name not in TOOL_TITLE_MAP:
        return None
    static_title = TOOL_TITLE_MAP[tool_name]
    if tool_name == "create_task":
        # Dynamic: extract task title from arguments
        task_title = first_call.get("arguments", {}).get("title", "")
        if task_title:
            return truncate_title(task_title)
        return None
    if static_title:
        return truncate_title(static_title)
    return None


def derive_title_from_message(message: str) -> Optional[str]:
    """Rule 2: Derive title from the user's message."""
    if is_greeting(message):
        return None
    return truncate_title(message)


# T006: Orchestrator
def generate_title(tool_calls: List[dict], user_message: str) -> Optional[str]:
    """Generate a conversation title using Rules 1→2→3.

    Rule 1: Try tool-call-based title.
    Rule 2: Try message-based title (skip greetings).
    Rule 3: Return None (frontend shows 'New Conversation').
    """
    # Rule 1
    title = derive_title_from_tool_calls(tool_calls)
    if title is not None:
        return title
    # Rule 2
    title = derive_title_from_message(user_message)
    if title is not None:
        return title
    # Rule 3 — fallback
    return None
