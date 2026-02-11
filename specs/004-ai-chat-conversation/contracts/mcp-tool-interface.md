# MCP Tool Interface Contract

**Feature**: 004-ai-chat-conversation
**Date**: 2026-02-10
**Note**: This defines the INTERFACE only. Tool implementation is Spec 5.

## Overview

The AI agent receives MCP tools at runtime via `MCPServerStdio`
transport. Tools are discovered automatically by the agent. This
contract defines what tools the agent expects and how it will invoke
them.

## Expected Tools

### add_task

**Description**: Create a new task for the user.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Task title (required)"
    },
    "description": {
      "type": "string",
      "description": "Optional task description"
    },
    "due_date": {
      "type": "string",
      "description": "Optional due date (ISO format)"
    }
  },
  "required": ["title"]
}
```

**Expected Return**: Structured JSON with created task details
```json
{
  "id": 42,
  "title": "Buy groceries",
  "completed": false,
  "created_at": "2026-02-10T14:30:00Z"
}
```

---

### list_tasks

**Description**: List all tasks for the user.

**Parameters**:
```json
{
  "type": "object",
  "properties": {},
  "required": []
}
```

**Expected Return**: JSON array of task objects
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "due_date": null
  }
]
```

---

### update_task

**Description**: Update an existing task.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "task_id": {
      "type": "integer",
      "description": "ID of the task to update"
    },
    "title": {
      "type": "string",
      "description": "New title"
    },
    "description": {
      "type": "string",
      "description": "New description"
    },
    "due_date": {
      "type": "string",
      "description": "New due date (ISO format)"
    }
  },
  "required": ["task_id"]
}
```

**Expected Return**: Updated task object or error
```json
{
  "id": 42,
  "title": "Buy organic groceries",
  "completed": false
}
```

---

### complete_task

**Description**: Toggle task completion status.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "task_id": {
      "type": "integer",
      "description": "ID of the task to complete/uncomplete"
    }
  },
  "required": ["task_id"]
}
```

**Expected Return**: Updated task with new completion status
```json
{
  "id": 42,
  "title": "Buy groceries",
  "completed": true
}
```

---

### delete_task

**Description**: Delete a task permanently.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "task_id": {
      "type": "integer",
      "description": "ID of the task to delete"
    }
  },
  "required": ["task_id"]
}
```

**Expected Return**: Confirmation of deletion
```json
{
  "deleted": true,
  "task_id": 42
}
```

---

## Tool Error Contract

When a tool encounters an error, it MUST return structured JSON:
```json
{
  "error": true,
  "message": "Task with ID 99999 not found",
  "code": "TASK_NOT_FOUND"
}
```

Error codes:
- `TASK_NOT_FOUND`: Requested task does not exist
- `INVALID_INPUT`: Input parameters failed validation
- `UNAUTHORIZED`: Operation not permitted for this user
- `INTERNAL_ERROR`: Unexpected server error

## Security Contract

- All tools MUST receive `user_id` from the backend (injected, not
  from agent input)
- Tools MUST scope all database queries to the provided user_id
- Tools MUST NOT accept user_id as a parameter from the agent
- Tools MUST return errors for cross-user access attempts
