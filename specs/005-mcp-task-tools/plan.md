# Implementation Plan: MCP Server & Task Tools

**Branch**: `005-mcp-task-tools` | **Date**: 2026-02-10 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-mcp-task-tools/spec.md`

## Summary

Connect the AI chat agent (Spec 4) to real task CRUD operations via an MCP server built with FastMCP. The server exposes 5 stateless tools (create, list, update, toggle, delete) that operate on the existing Task model in Neon PostgreSQL. The agent discovers tools automatically via the OpenAI Agents SDK's `MCPServerStdio` transport. All tools enforce user ownership at the query level.

## Technical Context

**Language/Version**: Python 3.12
**Primary Dependencies**: FastMCP 2.14+, OpenAI Agents SDK 0.8+, SQLModel 0.0.22+, FastAPI 0.115+
**Storage**: Neon Serverless PostgreSQL (existing `task` table — no schema changes)
**Testing**: Manual validation via quickstart.md checklist
**Target Platform**: Linux server (WSL2 development)
**Project Type**: Web application (backend + frontend)
**Performance Goals**: Tool execution < 2s per operation
**Constraints**: Tools must be stateless, user-scoped, no conversational logic in MCP server
**Scale/Scope**: Single user testing, 5 MCP tools

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Spec-Driven Development | PASS | Spec 005 approved, plan derived from spec |
| II. Agentic Execution | PASS | All code generated via Claude Code |
| III. Deterministic Development | PASS | Same spec → same tool definitions |
| IV. Security-First Design | PASS | user_id required in every tool, WHERE clause scoping |
| V. Separation of Concerns | PASS | MCP server = data ops only, agent = reasoning, API = auth |
| VI. Reviewability | PASS | Each phase produces auditable artifacts |
| VII. AI Tool-Mediation | PASS | Agent performs ALL task ops via MCP tools only |
| VIII. Stateless AI Services | PASS | MCP tools are stateless, no in-memory state |
| IX. Deterministic Tooling | PASS | Tools validate inputs, return structured JSON |
| X. Clear Responsibility Boundaries | PASS | MCP tools don't call AI; agent doesn't access DB directly |
| XI. Safety by Design | PASS | user_id from JWT → passed to agent → included in tool calls |

**Gate result**: ALL PASS — proceed.

## Project Structure

### Documentation (this feature)

```text
specs/005-mcp-task-tools/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── mcp-tools.md     # Phase 1 output — tool interface contracts
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── agent/
│   │   ├── __init__.py           # Existing
│   │   ├── agent_definition.py   # MODIFY — pass mcp_servers
│   │   ├── agent_runner.py       # MODIFY — create MCPServerStdio, pass to agent
│   │   └── mcp_server.py         # NEW — FastMCP server with 5 task tools
│   ├── models/
│   │   └── task_model.py         # Existing — no changes
│   ├── services/
│   │   ├── database.py           # Existing — no changes
│   │   └── task_service.py       # Existing — reused by MCP tools
│   ├── api/
│   │   ├── main.py               # Existing — no changes
│   │   └── routes/
│   │       └── chat.py           # Existing — no changes
│   └── config/
│       └── settings.py           # Existing — no changes
└── requirements.txt              # Existing — fastmcp already added in Spec 4

frontend/                          # No changes for this spec
```

**Structure Decision**: Backend-only changes. Only 1 new file (`mcp_server.py`) and 2 modified files (`agent_definition.py`, `agent_runner.py`). Frontend is unchanged.

## Architecture Overview

### Data Flow

```
User (chat UI)
  → POST /api/{user_id}/chat (FastAPI, JWT validated)
    → chat.py extracts user_id from JWT
      → agent_runner.py creates MCPServerStdio subprocess
        → Agent.run() with conversation history + mcp_servers
          → Agent decides to call tool (e.g., create_task)
            → MCPServerStdio sends tool call to mcp_server.py via stdio
              → mcp_server.py imports task_service, creates Session, executes DB operation
              → Returns structured JSON result via stdio
            → Agent receives tool result, generates response
          → agent_runner returns (response_text, tool_calls)
        → MCPServerStdio subprocess ends
      → chat.py persists response and tool_calls
    → Returns ChatResponse to frontend
  → Frontend displays agent response
```

### Key Architecture Decisions

#### D1: MCP Server as Standalone Script (stdio transport)

The MCP server is a standalone Python script (`mcp_server.py`) that the OpenAI Agents SDK spawns as a subprocess. It communicates via stdin/stdout using the MCP protocol. This means:

- **The MCP server is a separate process** from the FastAPI backend.
- It imports the same codebase (`task_service`, `database.py`) to access the DB.
- The `MCPServerStdio` context manager handles subprocess lifecycle.
- No network ports or HTTP involved between agent and tools.

#### D2: Database Access via Shared Imports

The MCP server script imports `engine` from `database.py` and creates its own `Session` for each tool call. This reuses the same connection string and engine configuration without duplicating code.

```python
# In mcp_server.py:
from src.services.database import engine
from sqlmodel import Session

@mcp.tool
def create_task(user_id: str, title: str, ...) -> str:
    with Session(engine) as session:
        # Use existing task_service functions
```

#### D3: user_id Passed as Tool Parameter

The agent receives `user_id` from the chat context and includes it in every tool call. The MCP server does not verify JWT tokens — that's done at the API layer. The MCP server trusts the `user_id` it receives because only the authenticated agent runner can invoke tools.

#### D4: Structured JSON String Returns

MCP tools return JSON-encoded strings (not raw dicts). This is because the MCP protocol transfers tool results as text content. The agent's LLM parses the JSON to understand the result.

```python
import json

@mcp.tool
def create_task(...) -> str:
    """..."""
    # ... DB operations ...
    return json.dumps({"status": "success", "task": {...}})
```

## Implementation Phases

### Phase 1: Foundation — MCP Server with Tools

**Goal**: Create the MCP server with all 5 task tools that operate directly on the database.

**Files**: `backend/src/agent/mcp_server.py` (NEW)

**Approach**:
1. Create `mcp_server.py` with FastMCP instance named "TaskTools"
2. Implement `create_task` tool — creates task via task_service
3. Implement `list_tasks` tool — lists tasks via task_service
4. Implement `update_task` tool — updates task via task_service
5. Implement `toggle_task` tool — toggles completion via task_service
6. Implement `delete_task` tool — deletes task via task_service
7. Each tool: validates inputs, calls task_service with Session, returns JSON string
8. Each tool: wraps DB operations in try/except, returns error JSON on failure
9. Add `if __name__ == "__main__": mcp.run()` for stdio entry point

**Key patterns**:
- All tools take `user_id: str` as first parameter
- All tools return `str` (JSON-encoded result)
- Each tool creates its own `Session(engine)` — stateless
- Error handling: catch exceptions → return `{"status": "error", "error": "..."}`

### Phase 2: Integration — Connect Agent to MCP Server

**Goal**: Wire the MCP server into the existing agent runner so the AI agent can discover and invoke tools.

**Files**: `backend/src/agent/agent_runner.py` (MODIFY), `backend/src/agent/agent_definition.py` (MODIFY)

**Approach**:
1. In `agent_runner.py`: import `MCPServerStdio` from `agents.mcp`
2. In `agent_runner.py`: resolve the absolute path to `mcp_server.py`
3. In `agent_runner.py`: create `MCPServerStdio` instance pointing to the script
4. In `agent_runner.py`: use `async with mcp_server` context manager around Agent creation
5. In `agent_runner.py`: pass connected server to `create_agent(mcp_servers=[server])`
6. In `agent_definition.py`: verify `mcp_servers` parameter is forwarded to `Agent()`
7. Ensure agent instructions guide the agent to use tools for task operations

### Phase 3: Validation — End-to-End Testing

**Goal**: Verify the full pipeline works: user sends chat message → agent calls MCP tool → database is mutated → response reflects reality.

**Approach**:
1. Start backend, verify MCP server subprocess spawns on first chat request
2. Test each tool via natural language: create, list, update, toggle, delete
3. Verify tasks created via chat appear in dashboard task list
4. Verify security: tools only return the authenticated user's tasks
5. Verify error handling: non-existent task, missing title, etc.
6. Verify statelessness: restart backend, confirm tools still work

## Risk Analysis

| Risk | Impact | Mitigation |
|------|--------|------------|
| MCP subprocess spawn overhead per request | Medium — adds latency | Accept for now; can optimize to pool/persist subprocess later |
| Database connection from subprocess | Low — uses same engine/URL | Subprocess imports same `database.py`; connection pooling via SQLAlchemy |
| Agent doesn't call tools (hallucinates instead) | High — data inconsistency | Update agent instructions to emphasize tool usage; verify in testing |
| MCP server import fails in subprocess context | Medium — tools unavailable | Test standalone: `python -c "from src.agent.mcp_server import mcp"` |

## Complexity Tracking

No constitution violations. All principles pass. No complexity justifications needed.
