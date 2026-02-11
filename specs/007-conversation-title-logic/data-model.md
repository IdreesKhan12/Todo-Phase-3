# Data Model: Conversation Title Logic

**Feature**: 007-conversation-title-logic
**Date**: 2026-02-11

## Entity Changes

### Conversation (modified)

| Field | Type | Nullable | Default | Notes |
|-------|------|----------|---------|-------|
| id | str (UUID) | No | uuid4() | Existing PK |
| user_id | str | No | — | Existing FK |
| **title** | **str** | **Yes** | **null** | **NEW: Max 50 chars. Write-once (never auto-overwritten once set).** |
| created_at | datetime | No | now() | Existing |
| updated_at | datetime | No | now() | Existing |

### Message (no changes)

Existing entity. Used as input for title derivation but not modified.

### ToolCallData (no changes)

Existing response schema. Used as input for Rule 1 title derivation.

## Response Schema Changes

### ConversationRead (modified)

| Field | Type | Notes |
|-------|------|-------|
| id | str | Existing |
| **title** | **str (optional)** | **NEW: Conversation title or null** |
| created_at | datetime | Existing |
| updated_at | datetime | Existing |

### ChatResponse (modified)

| Field | Type | Notes |
|-------|------|-------|
| conversation_id | str | Existing |
| response | str | Existing |
| tool_calls | list | Existing |
| **title** | **str (optional)** | **NEW: Conversation title (included when title is set/generated)** |

## Title Generation Rules (data flow)

```
Input: tool_calls_list (from agent), user_message (from request), conversation.title (from DB)

IF conversation.title is NOT null:
  → SKIP (write-once guard)

RULE 1 - Tool-based:
  IF tool_calls_list is not empty:
    first_tool = tool_calls_list[0]
    IF first_tool.tool_name == "create_task":
      title = first_tool.arguments.get("title", "")
    ELIF first_tool.tool_name == "list_tasks":
      title = "View Tasks"
    ELIF first_tool.tool_name == "toggle_task":
      title = "Complete Task"
    ELIF first_tool.tool_name == "update_task":
      title = "Update Task"
    ELIF first_tool.tool_name == "delete_task":
      title = "Delete Task"
    IF title is not empty:
      → SET conversation.title = truncate(title, 50)

RULE 2 - Message-based:
  IF user_message is not a greeting:
    title = truncate(user_message, 50)
    → SET conversation.title = title

RULE 3 - No action:
  → title stays null; frontend shows "New Conversation"
```

## Greeting Set

```
GREETINGS = {
  "hello", "hi", "hey", "greetings",
  "good morning", "good afternoon", "good evening",
  "howdy", "yo", "sup", "what's up"
}
```

Matching: lowercase, strip whitespace and trailing punctuation (`!?.`), then exact set membership.
