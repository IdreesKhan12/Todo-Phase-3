# MCP Tool Contracts: Task Operations

**Feature**: 005-mcp-task-tools
**Date**: 2026-02-10
**Server Name**: `TaskTools`

## Overview

All tools are registered on a single FastMCP server named "TaskTools". The server communicates via stdio transport. The OpenAI Agents SDK discovers tools automatically when the server is connected to the Agent.

## Tool Registry

| Tool Name | Description | Parameters | Returns |
|-----------|-------------|------------|---------|
| create_task | Create a new task for a user | user_id, title, description?, due_date? | Task object or error |
| list_tasks | List all tasks for a user | user_id | Array of task objects |
| update_task | Update an existing task | user_id, task_id, title?, description?, due_date? | Updated task or error |
| toggle_task | Toggle task completion status | user_id, task_id, completed | Updated task or error |
| delete_task | Delete a task | user_id, task_id | Confirmation or error |

## Tool Definitions

### create_task

```
Name: create_task
Description: Create a new task for a user. Requires a title. Optionally accepts a description and due date.

Parameters:
  - user_id (string, required): The ID of the user creating the task
  - title (string, required): Task title, 1-255 characters
  - description (string, optional): Task description, max 1000 characters, defaults to empty
  - due_date (string, optional): Due date as text, defaults to empty

Returns: JSON string with status and task details on success, or status and error message on failure.
```

### list_tasks

```
Name: list_tasks
Description: List all tasks belonging to a user. Returns all tasks regardless of completion status.

Parameters:
  - user_id (string, required): The ID of the user whose tasks to list

Returns: JSON string with status, tasks array, and count.
```

### update_task

```
Name: update_task
Description: Update an existing task. Only provided fields are updated. At least one field (title, description, or due_date) must be provided.

Parameters:
  - user_id (string, required): The ID of the task owner
  - task_id (integer, required): The ID of the task to update
  - title (string, optional): New title, 1-255 characters
  - description (string, optional): New description, max 1000 characters
  - due_date (string, optional): New due date as text

Returns: JSON string with status and updated task on success, or status and error on failure.
```

### toggle_task

```
Name: toggle_task
Description: Set a task's completion status. Use completed=true to mark as done, completed=false to reopen.

Parameters:
  - user_id (string, required): The ID of the task owner
  - task_id (integer, required): The ID of the task to toggle
  - completed (boolean, required): New completion status

Returns: JSON string with status and updated task on success, or status and error on failure.
```

### delete_task

```
Name: delete_task
Description: Permanently delete a task. This action cannot be undone.

Parameters:
  - user_id (string, required): The ID of the task owner
  - task_id (integer, required): The ID of the task to delete

Returns: JSON string with status and confirmation message on success, or status and error on failure.
```

## Error Response Format

All tools use a consistent error format:

```json
{
  "status": "error",
  "error": "Human-readable error description"
}
```

Error categories:
- **Validation errors**: Missing required fields, invalid format, out-of-range values
- **Not found errors**: Task ID doesn't exist or doesn't belong to the user
- **Database errors**: Connection failures, query errors (returned as generic error message)

## Security Contract

1. Every tool requires `user_id` as a mandatory parameter.
2. Every database query filters by `user_id` — tool results never leak data across users.
3. The MCP server does NOT verify JWT tokens — authentication happens at the API layer before the agent is invoked.
4. The agent receives `user_id` from the authenticated chat endpoint and includes it in every tool call.

## Transport Contract

- **Transport**: stdio (stdin/stdout)
- **Protocol**: MCP (Model Context Protocol)
- **Lifecycle**: The OpenAI Agents SDK spawns the MCP server as a subprocess, manages the connection via `MCPServerStdio` context manager, and terminates it when done.
- **Entry point**: `python backend/src/agent/mcp_server.py` (standalone script)
