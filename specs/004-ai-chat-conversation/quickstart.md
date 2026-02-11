# Quickstart: AI Chat & Conversation System

**Feature**: 004-ai-chat-conversation
**Date**: 2026-02-10

## Prerequisites

- Existing Phase 2 application running (backend + frontend)
- Neon PostgreSQL database with User and Task tables
- Valid user account with JWT authentication working
- Python 3.9+
- Node.js 16+

## Environment Variables (additions)

Add to `backend/.env`:
```bash
OPENAI_API_KEY=sk-...          # OpenAI API key for Agents SDK
```

No new frontend environment variables required.

## Backend Setup

### 1. Install New Dependencies

```bash
cd backend
pip install openai-agents fastmcp
```

### 2. Verify Database Tables

On server startup, the new Conversation and Message tables will be
created automatically by the existing `create_db_and_tables()` hook.
No manual migration needed.

### 3. Verify Chat Endpoint

```bash
# Start backend
python main.py

# Test chat endpoint (replace token and user_id)
curl -X POST http://localhost:8000/api/{user_id}/chat \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{"message": "Show my tasks"}'
```

Expected response:
```json
{
  "conversation_id": "uuid-here",
  "response": "Here are your current tasks: ...",
  "tool_calls": [...]
}
```

## Frontend Setup

### 1. Install New Dependencies

```bash
cd frontend
npm install @openai/chatkit-react
```

### 2. Verify Chat UI

1. Start the frontend: `npm run dev`
2. Log in with a valid account
3. Navigate to the chat interface
4. Type "Show my tasks" and press Enter
5. Verify the assistant responds with your task list

## Validation Checklist

- [ ] Backend starts without errors
- [ ] New database tables (conversation, message) are created
- [ ] Chat endpoint accepts POST requests with valid JWT
- [ ] Chat endpoint rejects requests without JWT (401)
- [ ] Chat endpoint rejects cross-user requests (403)
- [ ] AI agent responds to "Show my tasks"
- [ ] AI agent responds to "Add a task called Test"
- [ ] Conversation persists across page reloads
- [ ] Frontend chat UI renders messages correctly
- [ ] Tool call metadata is returned in response

## Troubleshooting

- **401 Unauthorized**: Check JWT token is valid and not expired
- **Database connection error**: Verify DATABASE_URL in .env
- **AI agent error**: Verify OPENAI_API_KEY is set correctly
- **Frontend CORS error**: Verify backend CORS allows frontend origin
- **Empty response**: Check MCP server is running and tools are
  registered
