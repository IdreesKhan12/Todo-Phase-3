# Tasks: MCP Server & Task Tools

**Input**: Design documents from `/specs/005-mcp-task-tools/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/mcp-tools.md

**Tests**: Not explicitly requested in the spec. Manual validation via quickstart checklist.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- Paths based on plan.md project structure

---

## Phase 1: Setup

**Purpose**: Verify dependencies are installed and existing infrastructure supports MCP integration

- [x] T001 Verify `fastmcp` and `openai-agents` packages are installed in backend/venv (both were added in Spec 4; confirm versions: fastmcp>=2.0.0, openai-agents>=0.0.7)
- [x] T002 Verify MCP server can import existing task_service and database engine by running: `python -c "from src.services.database import engine; from src.services.task_service import create_task; print('OK')"` from backend/

**Checkpoint**: Dependencies confirmed, existing codebase supports MCP tool imports

---

## Phase 2: Foundational — MCP Server Scaffold

**Purpose**: Create the MCP server file with FastMCP instance and entry point. This BLOCKS all user story tool implementations.

**CRITICAL**: No tool implementation can begin until this phase is complete.

- [x] T003 Create backend/src/agent/mcp_server.py with: FastMCP instance named "TaskTools", imports for json, logging, Session, engine from database.py, all task_service functions; add `if __name__ == "__main__": mcp.run()` entry point for stdio transport; add helper function `_serialize_task(task)` that converts a Task SQLModel instance to a dict with id, title, description, completed, due_date, created_at (ISO string), updated_at (ISO string)

**Checkpoint**: MCP server file exists, imports work, runs as standalone script (waits for stdio input)

---

## Phase 3: User Stories 1 & 2 — Create and List Tasks via Chat (Priority: P1)

**Goal**: User can create a task via chat and list their tasks via chat. These two tools together prove the full MCP pipeline end-to-end.

**Independent Test**: Send "Create a task called Buy groceries" in chat → verify task created. Send "Show my tasks" → verify list includes the new task.

### Implementation for User Stories 1 & 2

- [x] T004 [P] [US1] Implement `create_task` tool in backend/src/agent/mcp_server.py: decorator `@mcp.tool`, parameters (user_id: str, title: str, description: str = "", due_date: str = ""), creates Session(engine), calls task_service.create_task with TaskCreate model, returns JSON string with {"status": "success", "task": serialized_task} on success or {"status": "error", "error": "message"} on failure; validate title is non-empty and <=255 chars before calling service
- [x] T005 [P] [US2] Implement `list_tasks` tool in backend/src/agent/mcp_server.py: decorator `@mcp.tool`, parameters (user_id: str), creates Session(engine), calls task_service.get_tasks_by_user, returns JSON string with {"status": "success", "tasks": [serialized_tasks], "count": N}; handle empty list case (return count: 0)
- [x] T006 Wire MCP server into agent runner in backend/src/agent/agent_runner.py: import MCPServerStdio from agents.mcp, resolve absolute path to mcp_server.py using pathlib, in run_agent() create MCPServerStdio instance with params {"command": "python" or sys.executable, "args": [path_to_mcp_server]}, wrap Agent creation and Runner.run() inside `async with mcp_server as server:` context manager, pass [server] to create_agent(mcp_servers=[server])
- [x] T007 Update agent instructions in backend/src/agent/agent_definition.py: enhance AGENT_INSTRUCTIONS to explicitly tell the agent to ALWAYS use MCP tools for task operations (create_task, list_tasks, update_task, toggle_task, delete_task), NEVER fabricate task data, ALWAYS include the user_id parameter from context, and format tool results in a user-friendly way

**Checkpoint**: User can send "Create a task called Test" → task is created in DB and confirmed by agent. User can send "Show my tasks" → agent lists actual tasks from DB. Tasks appear on dashboard after page reload.

---

## Phase 4: User Story 3 — Update a Task via Chat (Priority: P2)

**Goal**: User can modify an existing task's title, description, or due date via chat.

**Independent Test**: Create a task via dashboard, then send "Rename my task X to Y" in chat. Verify the title changes in the database.

### Implementation for User Story 3

- [x] T008 [US3] Implement `update_task` tool in backend/src/agent/mcp_server.py: decorator `@mcp.tool`, parameters (user_id: str, task_id: int, title: str = "", description: str = "", due_date: str = ""), creates Session(engine), builds TaskUpdate model from provided non-empty fields, calls task_service.update_task, returns JSON string with updated task on success or error if task not found; validate at least one field is provided, title <=255 chars if provided, description <=1000 chars if provided

**Checkpoint**: User can send "Rename task X to Y" → task title updated in DB. Agent confirms the change with updated details.

---

## Phase 5: User Story 4 — Complete or Toggle a Task via Chat (Priority: P2)

**Goal**: User can mark a task as done or reopen it via chat.

**Independent Test**: Create a task, send "Mark my task as done" → verify completed=true in database.

### Implementation for User Story 4

- [x] T009 [US4] Implement `toggle_task` tool in backend/src/agent/mcp_server.py: decorator `@mcp.tool`, parameters (user_id: str, task_id: int, completed: bool), creates Session(engine), calls task_service.toggle_task_completion with TaskToggle model, returns JSON string with updated task on success or error if task not found

**Checkpoint**: User can send "Mark Buy groceries as done" → task completed status is true. "Reopen Buy groceries" → completed status is false.

---

## Phase 6: User Story 5 — Delete a Task via Chat (Priority: P3)

**Goal**: User can permanently delete a task via chat.

**Independent Test**: Create a task, send "Delete my task Buy groceries" → verify task is removed from database.

### Implementation for User Story 5

- [x] T010 [US5] Implement `delete_task` tool in backend/src/agent/mcp_server.py: decorator `@mcp.tool`, parameters (user_id: str, task_id: int), creates Session(engine), calls task_service.delete_task, returns JSON string with {"status": "success", "message": "Task {task_id} deleted successfully"} on success or {"status": "error", "error": "Task not found..."} if task doesn't exist or doesn't belong to user

**Checkpoint**: User can send "Delete task X" → task is removed from DB. Agent confirms deletion. Task disappears from dashboard after reload.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Error handling hardening, validation, and end-to-end verification

- [x] T011 [P] Add comprehensive error logging to all tools in backend/src/agent/mcp_server.py: use Python logging to log tool invocations (tool_name, user_id, parameters), log errors with traceback for debugging, ensure no stack traces leak into tool return values
- [x] T012 [P] Add input validation edge cases to tools in backend/src/agent/mcp_server.py: validate user_id is non-empty in every tool, validate task_id is a positive integer in update/toggle/delete tools, validate title length (1-255) and description length (max 1000) in create/update tools
- [x] T013 Run quickstart.md validation checklist: verify MCP server imports without errors, verify all 5 tools are registered, verify create/list/update/toggle/delete work end-to-end via chat, verify tasks created via chat appear on dashboard, verify user isolation (tools only return authenticated user's tasks), verify error handling (task not found, missing title)
- [x] T014 Verify statelessness: restart backend server, send chat message to existing conversation, confirm MCP tools still work and previously created tasks are intact

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all tool implementations
- **US1 & US2 (Phase 3)**: Depends on Foundational — the critical MVP phase
- **US3 (Phase 4)**: Depends on Phase 3 completion (needs agent wiring from T006/T007)
- **US4 (Phase 5)**: Can run in parallel with US3 after Phase 3 (different tool, same file)
- **US5 (Phase 6)**: Can run in parallel with US3/US4 after Phase 3 (different tool, same file)
- **Polish (Phase 7)**: Depends on all user stories being complete

### Within Phase 3 (Critical Path)

- T004 and T005 can run in parallel (different tools in same file, no dependencies)
- T006 depends on T003 (needs mcp_server.py to exist for the path reference)
- T007 can run in parallel with T006 (different file)
- Full integration testing requires T004 + T005 + T006 + T007 all complete

### Parallel Opportunities

- T004, T005 can run in parallel (create_task and list_tasks are independent tools)
- T008, T009, T010 can all run in parallel after Phase 3 (different tools, same file, no interdependencies)
- T011, T012 can run in parallel (different concerns in same file)

---

## Parallel Example: Phase 3 (MVP)

```bash
# Launch create and list tools in parallel:
Task: "Implement create_task tool in backend/src/agent/mcp_server.py"
Task: "Implement list_tasks tool in backend/src/agent/mcp_server.py"

# Then wire integration (sequential):
Task: "Wire MCP server into agent runner in backend/src/agent/agent_runner.py"
Task: "Update agent instructions in backend/src/agent/agent_definition.py"
```

## Parallel Example: Phases 4-6 (After MVP)

```bash
# Launch all remaining tools in parallel:
Task: "Implement update_task tool in backend/src/agent/mcp_server.py"
Task: "Implement toggle_task tool in backend/src/agent/mcp_server.py"
Task: "Implement delete_task tool in backend/src/agent/mcp_server.py"
```

---

## Implementation Strategy

### MVP First (User Stories 1 & 2)

1. Complete Phase 1: Setup (verify dependencies)
2. Complete Phase 2: Foundational (create mcp_server.py scaffold)
3. Complete Phase 3: US1 & US2 (create + list tools + agent wiring)
4. **STOP and VALIDATE**: Create a task via chat, list tasks via chat, verify on dashboard
5. This proves the full MCP pipeline: user → agent → MCP tool → DB → agent → user

### Incremental Delivery

1. Setup + Foundational → MCP server scaffold ready
2. US1 + US2 (P1) → Create & List via chat (MVP!)
3. US3 (P2) → Update via chat → validate
4. US4 (P2) → Toggle via chat → validate
5. US5 (P3) → Delete via chat → validate
6. Polish → Error handling, logging, full validation

### Suggested MVP Scope

**Phase 1 + Phase 2 + Phase 3 (US1 & US2)** = Minimum viable MCP integration

This delivers: user sends "Create a task called X" → task created in DB → "Show my tasks" → lists real tasks. Full round-trip proof.

---

## Notes

- [P] tasks = different files or independent functions, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently testable after Phase 3 is complete
- All 5 tools are in the same file (mcp_server.py) — tasks that add tools to this file can run in parallel because each tool is a separate decorated function with no interdependencies
- Commit after each phase or logical group
- Stop at any checkpoint to validate independently
- No frontend changes needed for this spec
- No new database tables or schema changes needed
