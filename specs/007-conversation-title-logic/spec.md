# Feature Specification: Professional Conversation Title Logic

**Feature Branch**: `007-conversation-title-logic`
**Created**: 2026-02-11
**Status**: Draft
**Input**: User description: "Professional Conversation Title Logic – generate meaningful conversation titles automatically, avoid generic labels, improve discoverability in sidebar"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Auto-Generated Title from Tool Action (Priority: P1)

A user opens the AI chat and asks the assistant to perform a task operation (e.g., "Add a task called Buy groceries"). After the assistant processes the request and invokes a tool, the conversation automatically receives a meaningful title derived from the tool action. The sidebar immediately reflects this title instead of the generic "Chat {date}" label.

**Why this priority**: Tool-based title generation covers the most common and highest-value chat interactions — task management operations. Users with many conversations need to quickly find the one where they created, updated, or deleted a specific task.

**Independent Test**: Send a message that triggers a tool call (e.g., "Create a task called Prepare presentation"). Verify the conversation title becomes "Prepare presentation" (derived from the task title). Check the sidebar displays this title.

**Acceptance Scenarios**:

1. **Given** a new conversation with no title, **When** the user sends "Add a task called Buy groceries" and the `create_task` tool is invoked, **Then** the conversation title is set to "Buy groceries"
2. **Given** a new conversation with no title, **When** the user sends "Show my tasks" and the `list_tasks` tool is invoked, **Then** the conversation title is set to "View Tasks"
3. **Given** a new conversation with no title, **When** the user sends "Delete task 5" and the `delete_task` tool is invoked, **Then** the conversation title is set to "Delete Task"
4. **Given** a conversation that already has a title, **When** the user sends another message that triggers a different tool, **Then** the title remains unchanged (never auto-overwritten)

---

### User Story 2 - Auto-Generated Title from Meaningful Message (Priority: P1)

A user opens a new chat and sends a meaningful message that does not trigger any tool call (e.g., "How do I organize my tasks by priority?"). The system ignores any preceding greeting messages (e.g., "hello", "hi") and derives the title from the first substantive user message.

**Why this priority**: Not all conversations involve tool calls. Users also ask questions, seek advice, or have general discussions. These conversations still need discoverable titles.

**Independent Test**: Start a new conversation, send "hello", then send "How do I organize my tasks by priority?". Verify the title becomes "How do I organize my tasks by priority" (greeting ignored, first meaningful message used).

**Acceptance Scenarios**:

1. **Given** a new conversation with no title, **When** the user sends "hello" followed by "What tasks are due this week?", **Then** the title is derived from "What tasks are due this week?" (the first meaningful message)
2. **Given** a new conversation with no title, **When** the user sends "Can you help me manage my daily schedule effectively and stay on top of deadlines?", **Then** the title becomes "Can you help me manage my daily schedule" (truncated to 50 characters at word boundary)
3. **Given** a new conversation with no title, **When** the user sends only "hi" and receives a response, **Then** the title remains empty (no meaningful content yet)

---

### User Story 3 - Sidebar Displays Conversation Titles (Priority: P1)

The chat sidebar displays conversation titles instead of the current generic "Chat {date}" label. Users can scan the sidebar and immediately understand what each conversation is about, improving navigation between conversations.

**Why this priority**: The sidebar is the primary navigation mechanism for conversations. Without meaningful titles, users cannot find previous conversations efficiently. This story delivers the visible UX improvement.

**Independent Test**: Open the chat page with multiple existing conversations. Verify each conversation shows its title in the sidebar. Verify new conversations without titles show "New Conversation" as the fallback.

**Acceptance Scenarios**:

1. **Given** multiple conversations with titles, **When** the user views the sidebar, **Then** each conversation displays its title as the primary label
2. **Given** a conversation with no title (no meaningful messages yet), **When** the user views the sidebar, **Then** it displays "New Conversation" as the fallback label
3. **Given** conversations in the sidebar, **When** the user reads the list, **Then** the date/time information is shown as secondary metadata (not the primary label)

---

### Edge Cases

- What happens when the user sends only greeting messages (e.g., "hi", "hello", "hey") and never sends meaningful content? Title remains empty; sidebar shows "New Conversation" fallback
- What happens when the user's first meaningful message exceeds 50 characters? Title is truncated to 50 characters at the nearest word boundary
- What happens when a tool call and a meaningful message both qualify in the same request? Tool call takes priority (Rule 1 > Rule 2)
- What happens when `create_task` is called with an empty or very long task title? Title uses the task title truncated to 50 characters; if empty, falls through to Rule 2 (message-based) or Rule 3 (fallback)
- What happens with concurrent conversations? Each conversation's title is independently determined; no cross-conversation interference

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST store a title field on each conversation, defaulting to empty/null for new conversations
- **FR-002**: System MUST generate a conversation title when one does not already exist, triggered after each message exchange
- **FR-003**: System MUST NOT overwrite an existing conversation title once set (write-once semantics)
- **FR-004**: System MUST apply title generation rules in priority order: (1) tool call context, (2) meaningful user message, (3) fallback
- **FR-005**: For `create_task` tool calls, system MUST derive the title from the task's title argument
- **FR-006**: For `list_tasks` tool calls, system MUST set the title to "View Tasks"
- **FR-007**: For `toggle_task` tool calls, system MUST set the title to "Complete Task"
- **FR-008**: For `update_task` tool calls, system MUST set the title to "Update Task"
- **FR-009**: For `delete_task` tool calls, system MUST set the title to "Delete Task"
- **FR-010**: System MUST ignore greeting-only messages when determining the title from user messages; greetings include: "hello", "hi", "hey", "greetings", "good morning", "good afternoon", "good evening", "howdy", "yo", "sup", "what's up" (case-insensitive, with optional punctuation)
- **FR-011**: System MUST truncate message-derived titles to a maximum of 50 characters, breaking at the nearest word boundary
- **FR-012**: System MUST use "New Conversation" as the fallback display label in the sidebar when a conversation has no title
- **FR-013**: System MUST NOT make additional AI/LLM API calls for title generation; all logic must be deterministic and rule-based
- **FR-014**: Title generation logic MUST execute on the backend after the AI agent responds (backend-controlled)
- **FR-015**: The conversation list API response MUST include the title field so the frontend can display it
- **FR-016**: The chat response MUST include the conversation title so the frontend can update the sidebar immediately after a new title is generated

### Key Entities

- **Conversation**: Existing entity representing a chat session. Gains a new `title` attribute (text, nullable, default null). Title is set once and never auto-overwritten.
- **Message**: Existing entity. No changes. Used as input for title derivation (role, content fields).
- **Tool Call**: Existing data embedded in assistant messages. Used as input for Rule 1 title derivation (tool_name, arguments fields).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of conversations that involve tool calls receive a descriptive title reflecting the tool action within the same request cycle
- **SC-002**: 100% of conversations with non-greeting user messages receive a title derived from the first meaningful message
- **SC-003**: The sidebar displays conversation titles instead of generic date labels for all conversations that have titles
- **SC-004**: No conversation title is ever overwritten once set, verified across multiple message exchanges
- **SC-005**: Title generation adds zero additional external API calls (no LLM calls, no third-party services)
- **SC-006**: All conversation titles are 50 characters or fewer
- **SC-007**: Users can distinguish between conversations in the sidebar by reading their titles without needing to open each one

## Assumptions

- The existing greeting list (FR-010) covers the common English greetings. Non-English greetings are not in scope.
- "Meaningful message" means any user message that is not exclusively a greeting from the defined list.
- The `toggle_task` tool is the tool used for marking tasks complete/incomplete; its title is always "Complete Task" regardless of toggle direction.
- Filler word trimming (mentioned in the original description) is simplified to truncation at word boundary rather than NLP-based filler removal, to keep logic deterministic and simple.
- The frontend sidebar already renders a conversation list; this feature changes the displayed label, not the sidebar structure.
