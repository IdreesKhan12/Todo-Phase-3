# Quickstart: MCP Server & Task Tools

**Feature**: 005-mcp-task-tools
**Date**: 2026-02-10

## Prerequisites

- Backend from Spec 1 and Spec 4 running (`backend/` with FastAPI + AI agent)
- Neon PostgreSQL database with `task` table populated
- `OPENAI_API_KEY` set in `backend/.env`
- `DATABASE_URL` set in `backend/.env` pointing to Neon PostgreSQL
- Python venv activated with all dependencies installed

## Setup Steps

1. **Verify dependencies are installed**:
   ```bash
   cd backend
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. **Verify MCP server runs standalone** (smoke test):
   ```bash
   cd backend
   python -c "from src.agent.mcp_server import mcp; print('MCP server imports OK')"
   ```

3. **Start backend** (MCP server is integrated automatically):
   ```bash
   cd backend
   python -m uvicorn src.api.main:app --host 0.0.0.0 --port 8000 --reload
   ```

4. **Start frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

## Validation Checklist

### MCP Server Basics
- [ ] `backend/src/agent/mcp_server.py` exists and imports without errors
- [ ] FastMCP server defines 5 tools: create_task, list_tasks, update_task, toggle_task, delete_task
- [ ] Each tool accepts `user_id` as a required parameter

### Agent Integration
- [ ] `backend/src/agent/agent_runner.py` creates MCPServerStdio pointing to mcp_server.py
- [ ] `backend/src/agent/agent_definition.py` receives mcp_servers in create_agent()
- [ ] Agent can discover all 5 tools (visible in tool_calls response)

### End-to-End Operations (via Chat UI)
- [ ] **Create**: Send "Create a task called Test task" → task appears in dashboard
- [ ] **List**: Send "Show my tasks" → response lists all user's tasks accurately
- [ ] **Update**: Send "Rename Test task to Updated task" → task title changes in dashboard
- [ ] **Toggle**: Send "Mark Updated task as done" → task shows as completed in dashboard
- [ ] **Delete**: Send "Delete Updated task" → task disappears from dashboard

### Security
- [ ] Tool calls only return tasks belonging to the authenticated user
- [ ] Requesting another user's tasks returns empty results (not an error)
- [ ] MCP tools enforce user_id in all database queries

### Error Handling
- [ ] Send "Delete task 99999" → agent responds with "task not found" (not a crash)
- [ ] Send "Create a task" without a title → agent asks for a title
- [ ] Database errors are caught and returned as structured error responses

### Statelessness
- [ ] Restart backend server
- [ ] Send a message to existing conversation → agent still works
- [ ] Create a task via chat → task persists after restart

## Troubleshooting

### MCP server fails to start
- Check that `fastmcp` is installed: `pip show fastmcp`
- Check that `mcp_server.py` can be run: `python backend/src/agent/mcp_server.py` (should wait for stdin input)
- Verify DATABASE_URL is set in .env

### Agent doesn't use tools
- Verify `mcp_servers` parameter is being passed to `create_agent()`
- Check agent runner creates MCPServerStdio correctly
- Look for "Tool invoked" log messages in backend output

### Tool returns error
- Check backend logs for the full error traceback
- Verify user_id is being passed correctly from the agent
- Test the tool function directly: import and call with test data
