# Tasks: AI Chat & Conversation System

**Input**: Design documents from `/specs/004-ai-chat-conversation/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are not explicitly requested in the spec. Manual validation via quickstart checklist.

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

**Purpose**: Install dependencies and create project scaffolding for AI chat feature

- [x] T001 [P] Add `openai-agents` and `fastmcp` to backend/requirements.txt
- [x] T002 [P] Add `@openai/chatkit-react` to frontend/package.json and run npm install
- [x] T003 [P] Create backend/src/agent/ directory with empty `__init__.py`
- [x] T004 Add `OPENAI_API_KEY` to backend/.env.example and document in quickstart

**Checkpoint**: Dependencies installed, directory structure ready

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database models, service layer, and CORS update that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 [P] Create Conversation SQLModel in backend/src/models/conversation_model.py per data-model.md (id UUID PK, user_id indexed, created_at, updated_at)
- [x] T006 [P] Create Message SQLModel in backend/src/models/message_model.py per data-model.md (id UUID PK, conversation_id indexed, user_id indexed, role, content, tool_calls nullable JSON string, created_at)
- [x] T007 Import Conversation and Message models in backend/src/services/database.py so create_db_and_tables() picks them up on startup
- [x] T008 Create chat service in backend/src/services/chat_service.py with functions: create_conversation(user_id), get_conversation(conversation_id, user_id), get_conversations_by_user(user_id), get_messages(conversation_id, user_id, limit=50), create_message(conversation_id, user_id, role, content, tool_calls=None), update_conversation_timestamp(conversation_id, user_id) — all queries scoped to user_id per security contract
- [x] T009 Add Pydantic request/response schemas for chat endpoint in backend/src/models/conversation_model.py: ChatRequest(message: str, conversation_id: Optional[str]), ChatResponse(conversation_id: str, response: str, tool_calls: list), ConversationRead(id, created_at, updated_at), MessageRead(id, role, content, tool_calls, created_at)
- [x] T010 Verify CORS middleware in backend/src/api/main.py allows frontend origin for new chat routes

**Checkpoint**: Foundation ready — database tables auto-created, chat service operational, schemas defined

---

## Phase 3: User Story 1 — Send a Chat Message to Manage Tasks (Priority: P1)

**Goal**: Authenticated user sends a natural language message, AI agent processes it via MCP tools, response is persisted and returned

**Independent Test**: Send POST /api/{user_id}/chat with a valid JWT and message "Show my tasks" — verify response contains conversation_id, response text, and tool_calls array

### Implementation for User Story 1

- [x] T011 [P] [US1] Create agent definition in backend/src/agent/agent_definition.py: define Agent with name="Todo Assistant", instructions for friendly task management, mcp_servers parameter placeholder (MCP server will be connected in Spec 5; use empty tools list as fallback)
- [x] T012 [P] [US1] Create agent runner wrapper in backend/src/agent/agent_runner.py: async function run_agent(messages: list[dict], user_id: str) that creates Agent instance, calls Runner.run() with conversation history, extracts result.final_output and tool call metadata from result.new_items, returns (response_text, tool_calls_list); includes try/except for agent execution errors returning friendly fallback message
- [x] T013 [US1] Create chat route in backend/src/api/routes/chat.py: POST /chat endpoint that validates JWT via get_current_user_id dependency, validates user_id path param matches token, validates message (not empty, not whitespace, <=10000 chars), resolves or creates conversation, fetches history, persists user message, calls run_agent, persists assistant message with tool_calls, updates conversation timestamp, returns ChatResponse per contracts/chat-api.md
- [x] T014 [US1] Register chat router in backend/src/api/main.py: include chat.router with prefix="/api/{user_id}" matching existing task route pattern
- [x] T015 [US1] Add CHAT endpoints to frontend/src/config/api.js: SEND(userId) → `/api/${userId}/chat`, CONVERSATIONS(userId) → `/api/${userId}/conversations`, MESSAGES(userId, convId) → `/api/${userId}/conversations/${convId}/messages`
- [x] T016 [US1] Create ChatInterface component in frontend/src/components/ChatInterface.tsx: message list display, text input field, send button, loading state while waiting for response, calls POST to CHAT.SEND endpoint with JWT from localStorage, renders user and assistant messages, stores conversation_id in component state for continuity
- [x] T017 [US1] Create chat page in frontend/src/app/chat/page.tsx: protected route (use ProtectedRoute wrapper per existing pattern), renders ChatInterface component, passes user context from useAuth hook
- [x] T018 [US1] Add navigation link to chat page from dashboard in frontend/src/app/dashboard/page.tsx: add "Chat" button/link that navigates to /chat

**Checkpoint**: User can send a message from ChatKit UI → backend processes via agent → response displayed. Full lifecycle working.

---

## Phase 4: User Story 2 — Continue an Existing Conversation (Priority: P2)

**Goal**: User returns to an existing conversation, system reconstructs history from DB, agent responds with context awareness

**Independent Test**: Send two messages with same conversation_id — verify second response demonstrates awareness of first exchange

### Implementation for User Story 2

- [x] T019 [US2] Add GET /conversations endpoint to backend/src/api/routes/chat.py: returns list of ConversationRead for authenticated user, sorted by updated_at descending, uses get_conversations_by_user from chat_service
- [x] T020 [US2] Add GET /conversations/{conversation_id}/messages endpoint to backend/src/api/routes/chat.py: returns list of MessageRead for authenticated user's conversation, validates ownership, uses get_messages from chat_service
- [x] T021 [US2] Enhance ChatInterface component in frontend/src/components/ChatInterface.tsx: on mount, fetch conversation list via GET CONVERSATIONS endpoint; allow user to select existing conversation to continue; load message history via GET MESSAGES endpoint when conversation selected; pre-populate message list with history
- [x] T022 [US2] Persist conversation_id across page reloads in frontend/src/components/ChatInterface.tsx: store active conversation_id in sessionStorage (not localStorage per FR-016 — session-scoped only); restore on component mount; clear on logout

**Checkpoint**: User can leave and return to a conversation. History loads from DB. Agent responds with context from prior messages.

---

## Phase 5: User Story 4 — Chat with Enforced User Isolation (Priority: P1)

**Goal**: All chat operations enforce JWT authentication and user ownership at every layer

**Independent Test**: Authenticate as User A, create conversation, then attempt to access it as User B — verify 403 rejection

### Implementation for User Story 4

- [x] T023 [US4] Add conversation ownership validation to all chat endpoints in backend/src/api/routes/chat.py: POST /chat verifies conversation_id belongs to authenticated user (403 if not), GET /conversations filters by JWT user_id only, GET /conversations/{id}/messages verifies conversation ownership (403 if not owner, 404 if not found)
- [x] T024 [US4] Verify all chat_service functions in backend/src/services/chat_service.py enforce user_id in WHERE clauses: get_conversation(id, user_id), get_messages(conv_id, user_id), create_message checks conversation ownership before insert; no function accepts data without user_id scoping
- [x] T025 [US4] Add input validation to POST /chat in backend/src/api/routes/chat.py: reject requests with no/invalid JWT (401), reject user_id mismatch between path and token (403), reject invalid conversation_id UUID format (400), reject empty/whitespace/over-limit messages (400)

**Checkpoint**: Authentication and user isolation enforced. Cross-user access returns 403. Missing JWT returns 401.

---

## Phase 6: User Story 3 — Receive Helpful Error Responses (Priority: P3)

**Goal**: AI agent handles errors gracefully — task not found, ambiguous input, tool failures — with friendly natural language responses

**Independent Test**: Send "Delete task 99999" — verify assistant responds with friendly "task not found" message, not a raw error

### Implementation for User Story 3

- [x] T026 [US3] Enhance agent instructions in backend/src/agent/agent_definition.py: add explicit guidance for handling errors (task not found → explain helpfully, ambiguous request → ask for clarification, tool failure → acknowledge and suggest retry), ensure agent never exposes raw error messages or stack traces
- [x] T027 [US3] Add error handling wrapper in backend/src/agent/agent_runner.py: catch agent execution exceptions, catch MCP tool connection failures, catch timeout errors; return user-friendly fallback messages for each case; log errors with conversation_id and message_id for traceability (FR-019)
- [x] T028 [US3] Add 503 Service Unavailable response handling to POST /chat in backend/src/api/routes/chat.py: if agent runner returns a fatal error (not a tool error handled by agent), return 503 with "AI service temporarily unavailable" per contracts/chat-api.md
- [x] T029 [US3] Add error display handling in frontend/src/components/ChatInterface.tsx: handle 400, 401, 403, 404, 503 responses from chat endpoint; display user-friendly error messages in the chat UI; do not break the chat interface on errors

**Checkpoint**: All error paths produce friendly responses. No raw errors reach the user. Errors are logged with traceability.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Logging, validation hardening, and end-to-end verification

- [x] T030 [P] Add tool call logging in backend/src/agent/agent_runner.py: log every tool invocation with tool_name, arguments, result, conversation_id, message_id, user_id using Python logging (FR-019, SC-007)
- [x] T031 [P] Add message length validation constant (MAX_MESSAGE_LENGTH=10000) in backend/src/models/conversation_model.py and reference from chat route validation
- [ ] T032 Run quickstart.md validation checklist: verify backend starts, tables created, chat endpoint works with JWT, rejects without JWT, conversations persist across reloads, frontend renders messages
- [ ] T033 Verify statelessness: restart backend server, send message with existing conversation_id, confirm conversation history is preserved and agent responds with context (SC-008)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational phase completion
- **US2 (Phase 4)**: Depends on US1 completion (needs working chat endpoint)
- **US4 (Phase 5)**: Can start after US1 (security hardening of existing endpoints)
- **US3 (Phase 6)**: Can start after US1 (error handling enhancement)
- **Polish (Phase 7)**: Depends on all user stories being complete

### Within Each User Story

- Models before services (already in Foundational)
- Services before endpoints
- Backend before frontend
- Core implementation before integration

### Parallel Opportunities

- T001, T002, T003 can run in parallel (Setup — different files)
- T005, T006 can run in parallel (different model files)
- T011, T012 can run in parallel (different agent files)
- T015, T016 can run in parallel with T013 (frontend and backend in parallel once agent is ready)
- US4 (Phase 5) and US3 (Phase 6) can run in parallel after US1
- T030, T031 can run in parallel (Polish phase — different concerns)

---

## Parallel Example: Phase 1 Setup

```bash
# Launch all setup tasks together:
Task: "Add openai-agents and fastmcp to backend/requirements.txt"
Task: "Add @openai/chatkit-react to frontend/package.json"
Task: "Create backend/src/agent/ directory"
```

## Parallel Example: Phase 2 Foundational

```bash
# Launch model tasks together:
Task: "Create Conversation SQLModel in backend/src/models/conversation_model.py"
Task: "Create Message SQLModel in backend/src/models/message_model.py"
```

## Parallel Example: US1 Implementation

```bash
# Launch agent tasks together:
Task: "Create agent definition in backend/src/agent/agent_definition.py"
Task: "Create agent runner wrapper in backend/src/agent/agent_runner.py"

# Then launch frontend tasks together (after backend route is done):
Task: "Add CHAT endpoints to frontend/src/config/api.js"
Task: "Create ChatInterface component in frontend/src/components/ChatInterface.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Send a message, verify AI responds
5. Deploy/demo if ready — this proves the full lifecycle

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 4 → Security hardened → Verify isolation
4. Add User Story 2 → Conversation continuity → Test history
5. Add User Story 3 → Error handling polished → Test edge cases
6. Polish phase → Logging, validation, end-to-end verification

### Suggested MVP Scope

**Phase 1 + Phase 2 + Phase 3 (US1)** = Minimum viable AI chat

This delivers: authenticated user sends message → AI responds → conversation persisted. All other stories enhance this foundation.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- MCP tool implementation is Spec 5 — this spec uses tool interface stubs
- Agent will work with empty tools list until MCP server is connected in Spec 5
