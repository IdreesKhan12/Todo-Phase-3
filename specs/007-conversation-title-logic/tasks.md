# Tasks: Conversation Title Logic

**Input**: Design documents from `/specs/007-conversation-title-logic/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api-changes.md, quickstart.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks follow the 4-phase implementation plan. US1 (tool-based title) and US2 (message-based title) share the same backend integration point and are combined into one phase. US3 (sidebar display) is a separate frontend phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/` for backend, `frontend/src/` for frontend

---

## Phase 1: Schema Update (Shared Infrastructure)

**Purpose**: Add the `title` field to the Conversation model and all response schemas so downstream phases can read/write titles

- [x] T001 Add `title` field to `Conversation` model in `backend/src/models/conversation_model.py`: add `title: Optional[str] = Field(default=None, max_length=50)` to the Conversation class; this is a nullable column with max 50 characters
- [x] T002 [P] Add `title` field to `ConversationRead` response schema in `backend/src/models/conversation_model.py`: add `title: Optional[str] = None` to the ConversationRead class so the conversations list API returns titles
- [x] T003 [P] Add `title` field to `ChatResponse` response schema in `backend/src/models/conversation_model.py`: add `title: Optional[str] = None` to the ChatResponse class so the chat endpoint returns the title after generation

**Checkpoint**: Schema updated. Backend can store and return conversation titles. Existing conversations get null title (no data migration needed).

---

## Phase 2: Foundational — Title Generation Module (Blocking Prerequisite)

**Purpose**: Create the deterministic title generation service that both US1 and US2 depend on

**CRITICAL**: Chat integration (Phase 3) cannot begin until this module exists.

- [x] T004 Create `backend/src/services/title_service.py` with constants and helper functions: define `GREETINGS` frozenset containing "hello", "hi", "hey", "greetings", "good morning", "good afternoon", "good evening", "howdy", "yo", "sup", "what's up"; define `TOOL_TITLE_MAP` dict mapping tool names to static titles: `{"create_task": None, "list_tasks": "View Tasks", "toggle_task": "Complete Task", "update_task": "Update Task", "delete_task": "Delete Task"}` (None for create_task means dynamic); implement `is_greeting(message: str) -> bool` that lowercases, strips whitespace and trailing punctuation (`!?.`), and checks frozenset membership; implement `truncate_title(title: str, max_length: int = 50) -> str` that finds the last space at or before `max_length` and truncates there (if no space found, truncate at max_length)
- [x] T005 Add title derivation functions to `backend/src/services/title_service.py`: implement `derive_title_from_tool_calls(tool_calls: list) -> Optional[str]` — if tool_calls is non-empty, take the first tool call, look up `tool_name` in `TOOL_TITLE_MAP`; for `create_task` extract `arguments.get("title", "")` as the title; for others use the static map value; return `truncate_title(result)` or None if empty; implement `derive_title_from_message(message: str) -> Optional[str]` — if `is_greeting(message)` returns True, return None; otherwise return `truncate_title(message)`
- [x] T006 Add orchestrator function to `backend/src/services/title_service.py`: implement `generate_title(tool_calls: list, user_message: str) -> Optional[str]` — apply Rule 1 (call `derive_title_from_tool_calls`); if result is not None, return it; apply Rule 2 (call `derive_title_from_message`); if result is not None, return it; return None (Rule 3 fallback — frontend handles display)

**Checkpoint**: Title generation module complete. All 3 rules implemented as pure functions. Ready for chat integration.

---

## Phase 3: US1 + US2 — Backend Chat Integration (Priority: P1)

**Goal**: Wire title generation into the chat request lifecycle so conversations automatically receive titles from tool calls (US1) or meaningful messages (US2).

**Independent Test**: Send "Create a task called Buy groceries" in a new conversation → verify conversation title is "Buy groceries". Send "How do I organize tasks?" → verify title is "How do I organize tasks?". Send "hello" only → verify title remains null.

### Implementation for US1 + US2

- [x] T007 [US1] [US2] Add `update_conversation_title` function to `backend/src/services/chat_service.py`: implement `update_conversation_title(session: Session, conversation_id: str, user_id: str, title: str) -> None` that fetches the conversation by ID and user_id, sets `conversation.title = title`, and commits; this is the persistence layer for titles
- [x] T008 [US1] [US2] Integrate title generation into chat endpoint in `backend/src/api/routes/chat.py`: after the agent execution block and message persistence (after `create_message` for assistant), check if `conversation.title` is None; if so, call `generate_title(tool_calls_list, message)` from title_service; if result is not None, call `update_conversation_title(session, conversation.id, user_id, result)` and update the local `conversation` object; include `title=conversation.title` in the `ChatResponse` return value; import `generate_title` from `..services.title_service` and `update_conversation_title` from the chat_service

**Checkpoint**: Backend title generation fully wired. Tool-based titles (US1) and message-based titles (US2) both work. Write-once guard active (skip if title already set). Title returned in chat response.

---

## Phase 4: US3 — Sidebar Displays Conversation Titles (Priority: P1)

**Goal**: The chat sidebar shows conversation titles as the primary label instead of generic "Chat {date}".

**Independent Test**: Open the chat page with multiple conversations. Verify titled conversations show their title. Verify untitled conversations show "New Conversation".

### Implementation for US3

- [x] T009 [US3] Update `ConversationSummary` interface in `frontend/src/components/chat/ChatInterface.tsx`: add `title: string | null` field to the `ConversationSummary` TypeScript interface
- [x] T010 [US3] Update sidebar conversation display in `frontend/src/components/chat/ChatInterface.tsx`: replace the current display `Chat {new Date(conv.updated_at).toLocaleDateString()}` with `conv.title || "New Conversation"` as the primary label; move the date/time to a secondary line below the title

**Checkpoint**: Sidebar displays conversation titles. Users can distinguish conversations. "New Conversation" fallback works for untitled conversations.

---

## Phase 5: Polish & Validation

**Purpose**: End-to-end validation and cleanup

- [x] T011 Verify write-once semantics: test that sending a second tool-call message in an already-titled conversation does NOT change the title; verify by checking conversation title before and after the second message
- [x] T012 Verify greeting filtering: test "hello", "hi!", "Good Morning", "yo" are all correctly identified as greetings and do not generate titles; test that "hello world" is NOT a greeting (contains non-greeting words)
- [x] T013 Run quickstart.md validation checklist: verify all items in `specs/007-conversation-title-logic/quickstart.md` pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Schema Update (Phase 1)**: No dependencies — start immediately
- **Title Generation Module (Phase 2)**: Depends on Phase 1 (title field must exist in model)
- **Chat Integration (Phase 3)**: Depends on Phase 2 (title_service.py must exist)
- **Frontend Sidebar (Phase 4)**: Depends on Phase 1 (ConversationRead must include title). Can run in parallel with Phase 3 if schema is done.
- **Polish (Phase 5)**: Depends on Phases 3 and 4

### User Story Dependencies

- **US1 (Tool-based title)**: Needs Phase 1 + Phase 2 + T007 + T008
- **US2 (Message-based title)**: Needs Phase 1 + Phase 2 + T007 + T008 (same integration point as US1)
- **US3 (Sidebar display)**: Needs Phase 1 + T009 + T010 (frontend only; can start after schema update)

### Parallel Opportunities

- T002 and T003: Both modify response schemas in same file but different classes (can be one task in practice)
- T004, T005, T006: Sequential within title_service.py (same file)
- Phase 4 (frontend) can run in parallel with Phase 3 (backend) after Phase 1 is complete
- T011 and T012 (validation): Independent tests, can run in parallel

---

## Parallel Example: Phase 1 (Schema Update)

```bash
# T002 and T003 can run in parallel (different classes in same file):
Task: "Add title to ConversationRead schema"
Task: "Add title to ChatResponse schema"
```

## Parallel Example: Phase 3 + Phase 4

```bash
# After Phase 2 is complete, backend and frontend can proceed in parallel:
Task: "Wire title generation into chat endpoint (backend)"
Task: "Update sidebar to show titles (frontend)"
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Schema Update
2. Complete Phase 2: Title Generation Module
3. Complete T007 + T008: Backend integration
4. **STOP and VALIDATE**: Tool-based titles work in chat responses

### Incremental Delivery

1. Schema Update → Model ready
2. Title Module → Logic ready
3. Backend Integration → US1 + US2 working (titles generated)
4. Frontend Sidebar → US3 working (titles visible)
5. Polish → All validation passing

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- US1 and US2 share the same backend integration point (chat.py calls `generate_title` once, which applies Rules 1→2→3 in sequence) — they cannot be independently integrated
- US3 is purely frontend and can proceed in parallel with backend work after Phase 1
- Total: 13 tasks across 5 phases (1 new file, 3 modified files)
- All `title_service.py` functions are pure (no side effects, no DB access) — easy to reason about
