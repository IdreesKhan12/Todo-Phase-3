# Implementation Plan: Conversation Title Logic

**Branch**: `007-conversation-title-logic` | **Date**: 2026-02-11 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/007-conversation-title-logic/spec.md`

## Summary

Add deterministic, backend-controlled conversation title generation to the chat system. Titles are auto-generated from tool call context (Rule 1) or the first meaningful user message (Rule 2), with greeting filtering, 50-character truncation, and write-once semantics. The sidebar displays titles instead of generic "Chat {date}" labels.

## Technical Context

**Language/Version**: Python 3.9+ (backend), TypeScript (frontend Next.js 14)
**Primary Dependencies**: FastAPI, SQLModel, OpenAI Agents SDK (backend); React 18, Next.js App Router (frontend)
**Storage**: Neon Serverless PostgreSQL (existing `conversation` table — add `title` column)
**Testing**: Manual validation (per project convention)
**Target Platform**: Web application (Linux server + browser)
**Project Type**: Web (frontend + backend)
**Performance Goals**: Title generation adds <10ms to chat response (pure string logic, no external calls)
**Constraints**: No additional AI/LLM API calls (FR-013); deterministic logic only; backend-controlled (FR-014)
**Scale/Scope**: Small feature — 1 new column, 1 new service function, 2 modified endpoints, 1 frontend sidebar change

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Spec-Driven Development | PASS | Full spec with 16 FRs, 7 SCs, 3 user stories |
| II. Agentic Execution | PASS | All code generated via Claude Code |
| III. Deterministic Development | PASS | Title logic is entirely rule-based and deterministic (FR-013) |
| IV. Security-First Design | PASS | Title generation occurs within authenticated chat endpoint; no new auth surface |
| V. Separation of Concerns | PASS | Title logic in dedicated service function; backend generates, frontend displays |
| VI. Reviewability | PASS | Full spec → plan → tasks pipeline with PHRs |
| VII. AI Tool-Mediation | PASS | Title is derived from tool call metadata, not from AI reasoning |
| VIII. Stateless AI Services | PASS | Title is persisted to DB; no in-memory state |
| IX. Deterministic Tooling | PASS | Tool-to-title mapping is a static dictionary |
| X. Clear Responsibility Boundaries | PASS | Title service is separate from agent runner and chat endpoint |
| XI. Safety by Design | PASS | Title generation operates within existing auth context; no bypass |

**Result**: 11/11 PASS — no violations.

## Project Structure

### Documentation (this feature)

```text
specs/007-conversation-title-logic/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0: 7 research decisions
├── data-model.md        # Phase 1: Entity changes
├── quickstart.md        # Phase 1: Validation checklist
├── contracts/
│   └── api-changes.md   # Phase 1: API contract changes
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/sp.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   │   └── conversation_model.py  # MODIFY: Add title field to Conversation, ConversationRead, ChatResponse
│   ├── services/
│   │   ├── chat_service.py        # MODIFY: Add update_conversation_title function
│   │   └── title_service.py       # NEW: Title generation logic (generate_title, is_greeting, truncate_title)
│   └── api/
│       └── routes/
│           └── chat.py            # MODIFY: Call title generation after agent execution; include title in response

frontend/
├── src/
│   └── components/
│       └── chat/
│           └── ChatInterface.tsx   # MODIFY: Update ConversationSummary type; display title in sidebar
```

**Structure Decision**: Web application structure (Option 2). Backend changes are concentrated in 4 files (1 new, 3 modified). Frontend change is 1 file (sidebar display logic in ChatInterface.tsx).

## Implementation Phases

### Phase 1: Schema Update
**Files**: `backend/src/models/conversation_model.py`
**Changes**:
- Add `title: Optional[str] = Field(default=None, max_length=50)` to `Conversation` model
- Add `title: Optional[str] = None` to `ConversationRead` response schema
- Add `title: Optional[str] = None` to `ChatResponse` response schema

### Phase 2: Title Generation Module
**Files**: `backend/src/services/title_service.py` (NEW)
**Creates**:
- `GREETINGS` frozen set (11 entries)
- `TOOL_TITLE_MAP` dictionary (5 entries)
- `is_greeting(message: str) -> bool` — normalize and check membership
- `truncate_title(title: str, max_length: int = 50) -> str` — word boundary truncation
- `derive_title_from_tool_calls(tool_calls: list) -> Optional[str]` — Rule 1
- `derive_title_from_message(message: str) -> Optional[str]` — Rule 2
- `generate_title(tool_calls: list, user_message: str) -> Optional[str]` — orchestrator applying Rules 1→2→3

### Phase 3: Chat Integration
**Files**: `backend/src/services/chat_service.py`, `backend/src/api/routes/chat.py`
**Changes**:
- Add `update_conversation_title(session, conversation_id, user_id, title)` to `chat_service.py`
- In `chat.py` chat endpoint: after agent execution, call `generate_title()` if `conversation.title` is null
- Update conversation title in DB
- Include `title` in `ChatResponse`

### Phase 4: Frontend Sidebar Update
**Files**: `frontend/src/components/chat/ChatInterface.tsx`
**Changes**:
- Add `title: string | null` to `ConversationSummary` interface
- Replace `Chat {date}` display with `conversation.title || "New Conversation"`
- Show date/time as secondary metadata

## Key Decisions

| # | Decision | Rationale | See |
|---|----------|-----------|-----|
| 1 | Greeting detection via keyword set | Deterministic, no NLP deps, matches spec list | research.md #1 |
| 2 | Tool-to-title as Python dict | O(1) lookup, static mapping, easily extendable | research.md #2 |
| 3 | Title generation after agent response | Both tool calls and message available at this point | research.md #3 |
| 4 | Truncation at word boundary, 50 chars | Per spec FR-011; preserves readability | research.md #4 |
| 5 | null in DB, "New Conversation" in UI | Distinguishes "no title yet" from "title set" | research.md #5 |
| 6 | Nullable column addition | Non-breaking schema change, no data migration | research.md #6 |
| 7 | Title in ChatResponse + ConversationRead | Immediate sidebar update + list display | research.md #7 |

## Post-Design Constitution Re-Check

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Spec-Driven Development | PASS | All implementation phases map to spec FRs |
| II. Agentic Execution | PASS | Code generated via Claude Code |
| III. Deterministic Development | PASS | Title service is pure functions with no randomness |
| IV. Security-First Design | PASS | No new endpoints; title generated within authenticated context |
| V. Separation of Concerns | PASS | title_service.py is isolated; chat.py orchestrates |
| VI. Reviewability | PASS | Full audit trail: spec → plan → tasks |
| VII. AI Tool-Mediation | PASS | Title derived from tool metadata, not AI output |
| VIII. Stateless AI Services | PASS | Title persisted to DB immediately |
| IX. Deterministic Tooling | PASS | TOOL_TITLE_MAP is a static constant |
| X. Clear Responsibility Boundaries | PASS | title_service generates; chat_service persists; chat.py orchestrates; frontend displays |
| XI. Safety by Design | PASS | Title generation reuses existing authenticated session |

**Result**: 11/11 PASS — no violations. No complexity tracking needed.
