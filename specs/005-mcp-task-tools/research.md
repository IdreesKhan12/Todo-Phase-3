# Research: MCP Server & Task Tools

**Feature**: 005-mcp-task-tools
**Date**: 2026-02-10

## Research Tasks & Findings

### R1: FastMCP Server Setup and Tool Registration

**Decision**: Use FastMCP 2.x with `@mcp.tool` decorator for tool registration.

**Rationale**: FastMCP 2.x provides the simplest way to create MCP servers in Python. The decorator pattern auto-generates tool schemas from type annotations and docstrings, requiring minimal boilerplate. It's the official recommended approach for Python MCP servers.

**Alternatives considered**:
- Raw MCP SDK: Too much boilerplate for registering tools. FastMCP wraps this cleanly.
- HTTP-based MCP server: Requires network setup. stdio is simpler for in-process communication.

**Pattern**:
```python
from fastmcp import FastMCP

mcp = FastMCP("TaskTools")

@mcp.tool
def create_task(user_id: str, title: str, description: str = "") -> dict:
    """Create a new task"""
    # ... DB operations ...
    return {"status": "success", "task": {...}}
```

### R2: MCP Server Transport Mode (stdio vs HTTP)

**Decision**: Use stdio transport via `MCPServerStdio` from the OpenAI Agents SDK.

**Rationale**: stdio mode runs the MCP server as a subprocess managed by the Agent SDK. No network ports, no SSL, no CORS. The SDK spawns the server process, communicates via stdin/stdout, and manages the lifecycle automatically. This is the simplest integration path.

**Alternatives considered**:
- HTTP transport (`HostedMCPTool`): Requires running a separate HTTP server, managing ports, CORS. Adds unnecessary complexity for an in-process tool server.
- StreamableHTTP: Same complexity issues as HTTP. Better for remote/distributed setups, not local integration.

**Integration pattern**:
```python
from agents.mcp import MCPServerStdio

mcp_server = MCPServerStdio(
    name="Task Tools",
    params={
        "command": "python",
        "args": ["path/to/mcp_server.py"]
    }
)

async with mcp_server as server:
    agent = Agent(name="Todo Assistant", mcp_servers=[server])
```

### R3: Agent-to-MCP Server Connection in Chat Endpoint

**Decision**: Create the MCPServerStdio instance and use async context manager within the agent runner, spawning/tearing down the subprocess per request (or pooling later as optimization).

**Rationale**: The OpenAI Agents SDK requires MCP servers to be connected via async context manager (`async with`). The cleanest integration point is in the `agent_runner.py` where the Agent is created and Runner.run() is called. The MCP server subprocess lifecycle is managed by the context manager.

**Alternatives considered**:
- Global MCP server instance: MCPServerStdio requires async context manager; keeping it alive globally would require background task management and complicates error recovery.
- FastAPI lifespan events: Could start/stop the MCP server on app startup/shutdown, but the OpenAI SDK's context manager pattern doesn't easily support this.

**Key insight**: The `create_agent(mcp_servers=...)` function already accepts an `mcp_servers` parameter (placeholder from Spec 4). We just need to pass the connected server instance.

### R4: Database Access from MCP Server Process

**Decision**: The MCP server will import and use the existing `task_service.py` functions directly, creating its own SQLModel Session using the shared `engine` from `database.py`.

**Rationale**: The MCP server runs as a subprocess (when using stdio), so it needs its own database connection. Since it's a Python process importing from the same codebase, it can import the existing `engine` and `Session` setup from `database.py`, and call the same `task_service` functions that the REST API uses. This reuses all existing CRUD logic and validation.

**Alternatives considered**:
- HTTP calls to the REST API: Would add network overhead, authentication complexity (need to forward JWT), and circular dependencies. The MCP server would need to know the API URL and manage tokens.
- Duplicating SQL queries: Violates DRY. The existing task_service already has all needed operations.

### R5: Passing user_id to MCP Tools

**Decision**: Pass `user_id` as a required parameter to every MCP tool invocation.

**Rationale**: The AI agent knows the user_id from the chat context (passed to `run_agent()`). The agent will include user_id in every tool call. Each tool validates and scopes all DB queries to that user_id. This maintains the security model without the MCP server needing to verify JWTs independently.

**Alternatives considered**:
- Environment variable per request: MCP server is a subprocess; can't easily change env vars per request.
- Context/session in MCP server: Violates statelessness requirement.
- MCP server verifies JWT: Adds complexity; JWT is already verified at the API layer.

### R6: Error Handling Format for MCP Tools

**Decision**: Tools return structured JSON dicts with `status` ("success" or "error"), `data` (on success), and `error` (on failure) fields. Tools never raise exceptions that would crash the agent runner.

**Rationale**: The agent needs to interpret tool results and generate user-friendly responses. Structured responses let the agent distinguish success from failure and access specific error details. Returning strings would lose structure; raising exceptions would crash the agent runner.

**Pattern**:
```python
# Success:
{"status": "success", "task": {"id": 1, "title": "Buy groceries", ...}}

# Error:
{"status": "error", "error": "Task not found with id 99 for this user"}
```

### R7: MCP Server File Organization

**Decision**: Single file `backend/src/agent/mcp_server.py` containing the FastMCP server and all tool definitions.

**Rationale**: With only 5 tools (create, list, update, toggle, delete) that share the same import dependencies, a single file is the simplest organization. Each tool is a decorated function. The file runs as a standalone script via stdio transport.

**Alternatives considered**:
- Separate file per tool: Over-engineering for 5 tools.
- Tools in separate module, server in another: Unnecessary indirection.
