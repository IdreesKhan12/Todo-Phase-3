# Data Model: MCP Server & Task Tools

**Feature**: 005-mcp-task-tools
**Date**: 2026-02-10

## Overview

This feature introduces NO new database tables or schema changes. All MCP tools operate on the existing `task` table defined in Spec 1. This document references the existing model and defines the MCP tool interface contracts.

## Existing Entity: Task

**Table**: `task`
**Source**: `backend/src/models/task_model.py`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | Integer | PK, auto-increment | System-generated |
| title | String(255) | NOT NULL, min 1 char | Required for creation |
| description | String(1000) | Nullable | Optional |
| completed | Boolean | NOT NULL, default false | Toggle via tool |
| user_id | String(255) | NOT NULL, indexed | Ownership scoping |
| due_date | String | Nullable | Optional, string format |
| created_at | DateTime | NOT NULL | System-generated |
| updated_at | DateTime | NOT NULL | System-updated on changes |

## MCP Tool Input/Output Schemas

### Tool: create_task

**Input**:
| Parameter | Type | Required | Validation |
|-----------|------|----------|------------|
| user_id | string | yes | Non-empty |
| title | string | yes | 1-255 chars, non-empty |
| description | string | no | Max 1000 chars |
| due_date | string | no | Free-form string |

**Output (success)**:
```json
{
  "status": "success",
  "task": {
    "id": 1,
    "title": "Buy groceries",
    "description": null,
    "completed": false,
    "due_date": null,
    "created_at": "2026-02-10T12:00:00Z",
    "updated_at": "2026-02-10T12:00:00Z"
  }
}
```

**Output (error)**:
```json
{
  "status": "error",
  "error": "Title is required and must be between 1 and 255 characters"
}
```

### Tool: list_tasks

**Input**:
| Parameter | Type | Required | Validation |
|-----------|------|----------|------------|
| user_id | string | yes | Non-empty |

**Output (success)**:
```json
{
  "status": "success",
  "tasks": [
    {
      "id": 1,
      "title": "Buy groceries",
      "description": null,
      "completed": false,
      "due_date": null,
      "created_at": "2026-02-10T12:00:00Z",
      "updated_at": "2026-02-10T12:00:00Z"
    }
  ],
  "count": 1
}
```

### Tool: update_task

**Input**:
| Parameter | Type | Required | Validation |
|-----------|------|----------|------------|
| user_id | string | yes | Non-empty |
| task_id | integer | yes | Positive integer |
| title | string | no | 1-255 chars if provided |
| description | string | no | Max 1000 chars if provided |
| due_date | string | no | Free-form string |

**Output (success)**: Same structure as create_task success.

**Output (error)**:
```json
{
  "status": "error",
  "error": "Task not found with id 99 for this user"
}
```

### Tool: toggle_task

**Input**:
| Parameter | Type | Required | Validation |
|-----------|------|----------|------------|
| user_id | string | yes | Non-empty |
| task_id | integer | yes | Positive integer |
| completed | boolean | yes | true or false |

**Output (success)**: Same structure as create_task success.

### Tool: delete_task

**Input**:
| Parameter | Type | Required | Validation |
|-----------|------|----------|------------|
| user_id | string | yes | Non-empty |
| task_id | integer | yes | Positive integer |

**Output (success)**:
```json
{
  "status": "success",
  "message": "Task 1 deleted successfully"
}
```

**Output (error)**:
```json
{
  "status": "error",
  "error": "Task not found with id 99 for this user"
}
```

## State Transitions

```
[No Task] --create_task--> [Incomplete Task] --toggle_task(true)--> [Completed Task]
                                     ^                                      |
                                     |              toggle_task(false)       |
                                     +--------------------------------------+
                                     |
                             update_task (title/desc/due_date)
                                     |
                             delete_task --> [No Task]
```

## Security Invariants

- Every tool function MUST include `user_id` as a required parameter.
- Every database query MUST include `WHERE user_id = :user_id`.
- No tool may return tasks belonging to other users.
- Tool results never include `user_id` in the response (it's already known by the caller).
