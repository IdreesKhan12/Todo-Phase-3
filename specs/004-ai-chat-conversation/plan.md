# Implementation Plan: AI Chat & Conversation System

**Branch**: `004-ai-chat-conversation` | **Date**: 2026-02-10 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/004-ai-chat-conversation/spec.md`

## Summary

Implement an AI-powered conversational interface for the existing todo
application. Users send natural language messages via a ChatKit UI
frontend; a FastAPI backend authenticates the request, reconstructs
conversation history from the database, executes an OpenAI Agent with
MCP tool access, persists the response, and returns a structured
payload. The system is fully stateless per request with all
conversation continuity managed through database persistence.

## Technical Context

**Language/Version**: Python 3.9+ (backend), TypeScript/JavaScript (frontend)
**Primary Dependencies**: FastAPI 0.104.1, OpenAI Agents SDK (`openai-agents`), FastMCP (`fastmcp`), SQLModel 0.0.8, Next.js 14, React 18, `@openai/chatkit-react`
**Storage**: Neon Serverless PostgreSQL (existing) — new tables: conversation, message
**Testing**: Manual validation via quickstart checklist; pytest (backend)
**Target Platform**: Web (Linux server backend, browser frontend)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: 95% of chat responses within 10 seconds (SC-001)
**Constraints**: Stateless backend (no in-memory state), non-streaming responses, JWT auth required
**Scale/Scope**: Single-user concurrent chat, low message volume per user

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Evidence |
|---|-----------|--------|----------|
| I | Spec-Driven Development | PASS | Spec 4 approved; all code traces to FR-001 through FR-020 |
| II | Agentic Execution | PASS | All code generated via Claude Code |
| III | Deterministic Development | PASS | Same spec inputs produce same outputs |
| IV | Security-First Design | PASS | JWT auth, user isolation, ownership checks at every layer |
| V | Separation of Concerns | PASS | Frontend (ChatKit), Backend (FastAPI), Agent (OpenAI SDK), Tools (MCP), DB (PostgreSQL) — all separated |
| VI | Reviewability | PASS | Spec → Plan → Tasks → Implementation; full traceability |
| VII | AI Tool-Mediation | PASS | Agent uses MCP tools exclusively; no direct DB access |
| VIII | Stateless AI Services | PASS | No in-memory state; history reconstructed from DB per request |
| IX | Deterministic Tooling | PASS | MCP tools validate inputs, return structured JSON, stateless |
| X | Clear Responsibility Boundaries | PASS | Agent reasons, MCP tools execute, API routes, DB persists |
| XI | Safety by Design | PASS | JWT-derived identity, query-level ownership, no auth bypass |

**Gate Result**: PASS — all 11 principles satisfied.

## System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                      FRONTEND                             │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  Next.js App (existing)                             │ │
│  │  ┌─────────────┐  ┌──────────────────────────────┐ │ │
│  │  │ Dashboard   │  │ Chat Page                     │ │ │
│  │  │ (existing)  │  │ ┌──────────────────────────┐ │ │ │
│  │  │             │  │ │ ChatKit UI Component     │ │ │ │
│  │  │             │  │ │ - Message list            │ │ │ │
│  │  │             │  │ │ - Input field             │ │ │ │
│  │  │             │  │ │ - Send button             │ │ │ │
│  │  │             │  │ └──────────┬───────────────┘ │ │ │
│  │  └─────────────┘  └───────────┼───────────────────┘ │ │
│  └────────────────────────────────┼─────────────────────┘ │
└───────────────────────────────────┼───────────────────────┘
                                    │ POST /api/{user_id}/chat
                                    │ Authorization: Bearer <JWT>
                                    ▼
┌──────────────────────────────────────────────────────────┐
│                      BACKEND (FastAPI)                     │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ Chat Route: POST /api/{user_id}/chat                │ │
│  │  1. Validate JWT + user ownership                   │ │
│  │  2. Validate message content                        │ │
│  │  3. Resolve/create conversation                     │ │
│  │  4. Fetch conversation history from DB              │ │
│  │  5. Persist user message                            │ │
│  │  6. Execute AI Agent ─────────────────────┐        │ │
│  │  7. Extract response + tool metadata      │        │ │
│  │  8. Persist assistant message             │        │ │
│  │  9. Return response payload               │        │ │
│  └───────────────────────────────────────────┼────────┘ │
│                                              │          │
│  ┌───────────────────────────────────────────▼────────┐ │
│  │ OpenAI Agents SDK                                  │ │
│  │  - Agent definition (instructions, tool config)    │ │
│  │  - Runner.run(agent, conversation_history)         │ │
│  │  - Stateless: one invocation per request           │ │
│  │  - MCP tools available via MCPServerStdio          │ │
│  └───────────────────────────────────────────┬────────┘ │
│                                              │          │
│  ┌───────────────────────────────────────────▼────────┐ │
│  │ MCP Server (FastMCP)                [Spec 5]       │ │
│  │  - add_task, list_tasks, update_task               │ │
│  │  - complete_task, delete_task                      │ │
│  │  - User ID injected, not from agent                │ │
│  │  - All queries scoped to user_id                   │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Chat Service Layer                                 │ │
│  │  - create_conversation(user_id)                    │ │
│  │  - get_conversation(conv_id, user_id)              │ │
│  │  - get_messages(conv_id, user_id, limit)           │ │
│  │  - create_message(conv_id, user_id, role, content) │ │
│  └──────────────────────────┬─────────────────────────┘ │
└─────────────────────────────┼────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────┐
│              Neon Serverless PostgreSQL                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │  user    │  │  task    │  │conversa- │  │ message  │ │
│  │(existing)│  │(existing)│  │  tion    │  │  (new)   │ │
│  │          │  │          │  │  (new)   │  │          │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
└──────────────────────────────────────────────────────────┘
```

## Chat Request Lifecycle

```
1.  User types message in ChatKit UI
2.  Frontend sends POST /api/{user_id}/chat
    ├── Headers: Authorization: Bearer <JWT>
    └── Body: { message, conversation_id? }
3.  Backend validates JWT → extracts user_id from token
4.  Backend validates user_id from path matches JWT user_id
5.  Backend validates message (not empty, within length limit)
6.  Backend resolves conversation:
    ├── If conversation_id provided → fetch + verify ownership
    └── If no conversation_id → create new conversation
7.  Backend fetches conversation history from DB (last N messages)
8.  Backend persists user message to DB
9.  Backend constructs agent input:
    ├── System instructions (agent definition)
    ├── Conversation history (from DB)
    └── New user message (appended)
10. Backend executes: Runner.run(agent, input)
    ├── Agent interprets intent
    ├── Agent selects MCP tool(s)
    ├── MCP tool executes (scoped to user_id)
    └── Agent generates natural language response
11. Backend extracts from result:
    ├── result.final_output → response text
    └── result.new_items → tool call metadata
12. Backend persists assistant message to DB (with tool_calls)
13. Backend updates conversation.updated_at
14. Backend returns JSON:
    { conversation_id, response, tool_calls }
15. Frontend renders assistant response in ChatKit UI
```

## Agent Execution Strategy

**Agent Definition**:
```python
agent = Agent(
    name="Todo Assistant",
    instructions="""You are a helpful todo task management assistant.
    You help users manage their tasks using available tools.
    Always confirm actions in friendly natural language.
    Never make up task data — only report what tools return.
    If a request is unclear, ask for clarification.
    If a tool returns an error, explain it helpfully.""",
    mcp_servers=[mcp_server]
)
```

**Execution Pattern**:
- Single stateless agent invocation per request
- Conversation context injected from database as message list
- MCP tools exposed via MCPServerStdio transport
- Agent cannot access database directly
- Agent cannot bypass authorization
- `result.to_input_list()` used to extract messages for persistence

**History Format for Agent Input**:
```python
messages = [
    {"role": "user", "content": "Add a task called Buy groceries"},
    {"role": "assistant", "content": "I've added 'Buy groceries'..."},
    {"role": "user", "content": "Now show me all my tasks"},  # latest
]
result = await Runner.run(agent, messages)
```

## Project Structure

### Documentation (this feature)

```text
specs/004-ai-chat-conversation/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   ├── chat-api.md      # Chat endpoint contract
│   └── mcp-tool-interface.md  # MCP tool interface contract
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (from /sp.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   │   ├── user_model.py         # (existing)
│   │   ├── task_model.py         # (existing)
│   │   ├── conversation_model.py # NEW: Conversation SQLModel
│   │   └── message_model.py      # NEW: Message SQLModel
│   ├── services/
│   │   ├── database.py           # (existing, imports new models)
│   │   ├── task_service.py       # (existing)
│   │   └── chat_service.py       # NEW: Conversation/message CRUD
│   ├── api/
│   │   ├── main.py               # (existing, register new router)
│   │   └── routes/
│   │       ├── auth.py           # (existing)
│   │       ├── tasks.py          # (existing)
│   │       └── chat.py           # NEW: Chat endpoint route
│   ├── auth/
│   │   ├── jwt_handler.py        # (existing)
│   │   ├── utils.py              # (existing)
│   │   └── dependencies.py       # (existing)
│   └── agent/
│       ├── agent_definition.py   # NEW: Agent config + instructions
│       └── agent_runner.py       # NEW: Runner wrapper
├── main.py                       # (existing)
└── requirements.txt              # (existing, add new deps)

frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx              # (existing)
│   │   ├── login/page.tsx        # (existing)
│   │   ├── dashboard/page.tsx    # (existing)
│   │   └── chat/page.tsx         # NEW: Chat page
│   ├── components/
│   │   ├── ChatInterface.tsx     # NEW: ChatKit wrapper component
│   │   └── ...                   # (existing components)
│   ├── config/
│   │   └── api.js                # (existing, add chat endpoints)
│   └── context/
│       └── AuthContext.jsx        # (existing)
└── package.json                   # (existing, add chatkit dep)
```

**Structure Decision**: Web application layout following existing
project conventions. New files added to existing directories. No new
top-level directories. Backend agent logic in new `agent/` subdirectory
under `src/`.

## Key Design Decisions

### 1. Stateless Backend (Constitutional Requirement)

No in-memory conversation state. Every request:
- Fetches history from DB
- Executes agent
- Persists result to DB

**Tradeoff**: Higher DB reads per request. Acceptable for low-volume
todo chat.

### 2. Single Agent Per Request

One `Runner.run()` call per chat message. No multi-agent orchestration.

**Tradeoff**: Simpler implementation, less orchestration overhead.
Sufficient for 5 CRUD tools.

### 3. Non-Streaming Responses

Full response returned as single JSON. No SSE or WebSocket streaming.

**Tradeoff**: User waits for complete response (up to 10s). Simpler
frontend-backend contract.

### 4. MCP via MCPServerStdio

Agent accesses tools via stdio MCP transport. MCP server runs as a
subprocess managed by the backend.

**Tradeoff**: Process overhead per request. Clean separation between
agent and tools per constitution.

### 5. Tool Calls Stored as JSON String

`tool_calls` column in Message table stores serialized JSON. Not a
separate table.

**Tradeoff**: Less queryable, but tool calls are always fetched with
their message. Avoids unnecessary table proliferation.

### 6. Message History Truncation

Last 50 messages loaded for agent context (configurable). System
instructions always included.

**Tradeoff**: Older context lost. Acceptable for task management where
recent context matters most.

## Complexity Tracking

No constitution violations. No complexity justifications needed.

## Frontend Integration Contract

### Chat Page Behavior

1. Page loads → check authentication → redirect if not logged in
2. Fetch existing conversations (optional: list view)
3. User types message → send POST to chat endpoint
4. Display loading indicator while waiting for response
5. Receive response → render assistant message
6. Store conversation_id in component state for continuity
7. On page reload → conversation_id from URL or localStorage (session)

### ChatKit Integration

- `@openai/chatkit-react` provides base UI components
- Custom `api.fetch` override routes to FastAPI backend
- Messages rendered by ChatKit; backend provides all data
- No persistent state in frontend; conversation_id is session-scoped

### API Configuration Additions

```javascript
// In frontend/src/config/api.js
CHAT: {
  SEND: (userId) => `/api/${userId}/chat`,
  CONVERSATIONS: (userId) => `/api/${userId}/conversations`,
  MESSAGES: (userId, convId) =>
    `/api/${userId}/conversations/${convId}/messages`,
}
```

## Testing & Validation Strategy

| Test Category | What to Verify | FR/SC Reference |
|---------------|---------------|-----------------|
| Endpoint contract | POST /chat returns conversation_id, response, tool_calls | FR-001, FR-005 |
| New conversation | Omitting conversation_id creates new conversation | FR-002 |
| Conversation continuity | Same conversation_id returns context-aware response | FR-003, FR-006, SC-002 |
| Message persistence | User + assistant messages saved to DB | FR-004 |
| Agent intent | "Add task" invokes add_task tool | FR-008, SC-003 |
| Agent confirmation | Agent responds with natural language confirmation | FR-009, SC-006 |
| Auth required | No JWT → 401 | FR-013, SC-004 |
| User isolation | User B cannot access User A's conversation | FR-012, FR-014, SC-005 |
| Input validation | Empty/long messages rejected | FR-018 |
| Statelessness | Restart server → conversations survive | FR-020, SC-008 |
| Tool traceability | Tool calls logged with message/conversation IDs | FR-019, SC-007 |
| Error handling | Invalid task ID → friendly error message | FR-009 (error path) |
| Frontend renders | ChatKit displays messages from backend | FR-015 |
| Frontend stateless | Frontend does not persist chat state permanently | FR-016 |
