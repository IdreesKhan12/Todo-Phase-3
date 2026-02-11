# Research: Conversation Title Logic

**Feature**: 007-conversation-title-logic
**Date**: 2026-02-11

## Decision 1: Greeting Detection Strategy

**Decision**: Keyword list with case-insensitive matching and punctuation stripping

**Rationale**: A finite keyword list is deterministic, requires no NLP dependencies, and is trivially testable. The spec explicitly lists the greetings to match. Pattern matching (regex) adds complexity without benefit since the greeting set is small and well-defined.

**Alternatives considered**:
- Regex pattern matching: More flexible but harder to maintain and test; overkill for ~12 fixed words
- NLP-based intent classification: Violates FR-013 (no additional AI API calls) and adds latency/dependencies
- Levenshtein distance for fuzzy matching: Over-engineered; greetings have no misspelling tolerance requirement

**Implementation approach**: Normalize message by lowercasing and stripping leading/trailing whitespace and punctuation (`!?.`), then check if the result is in a frozen set of greeting words.

## Decision 2: Tool-to-Title Mapping Format

**Decision**: Python dictionary mapping `tool_name` → title derivation function/value

**Rationale**: A simple dict lookup is O(1), deterministic, and easily extendable. For `create_task`, the title is extracted from `arguments["title"]`. For all other tools, the title is a static string.

**Mapping**:
| Tool Name | Title Source |
|-----------|-------------|
| `create_task` | `arguments.get("title", "")` (dynamic) |
| `list_tasks` | `"View Tasks"` (static) |
| `update_task` | `"Update Task"` (static) |
| `toggle_task` | `"Complete Task"` (static) |
| `delete_task` | `"Delete Task"` (static) |

**Alternatives considered**:
- Configuration file: Unnecessary complexity for 5 static mappings
- Database-driven mapping: Violates simplicity; mappings are code constants

## Decision 3: Title Generation Timing in Request Cycle

**Decision**: Title is generated after the AI agent responds and before the HTTP response is sent, within the chat endpoint handler.

**Rationale**: At this point, both the user message and tool call results are available. Generating the title here ensures:
1. Tool calls (Rule 1) are available for inspection
2. The user message (Rule 2) is available for greeting filtering
3. The title can be included in the chat response (FR-016)
4. Only one DB write is needed (update conversation title)

**Sequence**:
1. Chat endpoint receives message
2. Agent executes and returns `(response_text, tool_calls_list)`
3. Messages are persisted
4. **Title generation runs** (if `conversation.title` is null)
5. Conversation timestamp updated
6. Response returned (includes title)

**Alternatives considered**:
- Before agent execution: Tool calls not yet available; can't apply Rule 1
- As a background task: Adds concurrency complexity; title wouldn't be in the immediate response
- In a database trigger: Violates separation of concerns; no access to tool call metadata

## Decision 4: Maximum Title Length and Truncation

**Decision**: 50 characters maximum, truncated at the nearest word boundary

**Rationale**: Per spec (FR-011). Truncation at word boundary preserves readability. If no word boundary exists before 50 chars (single long word), truncate at 50 chars with no ellipsis.

**Algorithm**:
1. If title length <= 50: return as-is
2. Find the last space character at or before position 50
3. If found: return title[:space_position]
4. If not found (single word >50 chars): return title[:50]

## Decision 5: Fallback Title Value

**Decision**: `null` in database; `"New Conversation"` displayed only in frontend sidebar

**Rationale**: Storing a fallback value in the database would make it impossible to distinguish "no title yet" from "title was explicitly set to the fallback." Keeping null in the DB and applying the fallback only at display time preserves the write-once guard (FR-003) and allows future title generation attempts.

## Decision 6: Schema Migration Strategy

**Decision**: Add nullable `title` column via SQLModel field addition + Alembic-style ALTER TABLE

**Rationale**: Adding a nullable column with default null is a non-breaking schema change. Existing conversations get null (no title), which is the correct initial state. No data migration needed.

## Decision 7: Chat Response Title Field

**Decision**: Add optional `title` field to `ChatResponse` and `ConversationRead` models

**Rationale**: FR-015 requires the conversation list API to include titles. FR-016 requires the chat response to include the title for immediate sidebar updates. Both are additive, non-breaking changes to existing response schemas.
