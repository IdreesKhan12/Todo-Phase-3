# Quickstart Validation: Conversation Title Logic

**Feature**: 007-conversation-title-logic
**Date**: 2026-02-11

## Pre-Implementation Checklist

- [ ] Spec reviewed (specs/007-conversation-title-logic/spec.md)
- [ ] Plan reviewed (specs/007-conversation-title-logic/plan.md)
- [ ] Research decisions reviewed (specs/007-conversation-title-logic/research.md)
- [ ] Data model changes reviewed (specs/007-conversation-title-logic/data-model.md)
- [ ] API contract changes reviewed (specs/007-conversation-title-logic/contracts/api-changes.md)
- [ ] Branch is `007-conversation-title-logic`

## Implementation Phases

### Phase 1: Schema Update
- [ ] `title` field added to `Conversation` model (nullable, default null)
- [ ] `title` field added to `ConversationRead` response schema
- [ ] `title` field added to `ChatResponse` response schema
- [ ] Database table updated (ALTER TABLE or auto-migration)

### Phase 2: Title Generation Module
- [ ] `generate_title` function created in backend service
- [ ] Greeting set defined and filtering works (case-insensitive, punctuation-stripped)
- [ ] Tool-to-title mapping implemented for all 5 tools
- [ ] Truncation to 50 chars at word boundary works correctly
- [ ] Write-once guard: skips if title already set

### Phase 3: Chat Integration
- [ ] Title generation called after agent execution in chat endpoint
- [ ] Conversation title persisted to database
- [ ] Chat response includes title field
- [ ] Conversation list endpoint returns title field

### Phase 4: Frontend Sidebar
- [ ] `ConversationSummary` interface updated with `title` field
- [ ] Sidebar displays title as primary label
- [ ] Sidebar shows "New Conversation" for null titles
- [ ] Date/time shown as secondary metadata

## Validation Tests

| Test Case | Input | Expected Title |
|-----------|-------|----------------|
| create_task tool call | "Add task Buy groceries" | "Buy groceries" |
| list_tasks tool call | "Show my tasks" | "View Tasks" |
| toggle_task tool call | "Complete task 1" | "Complete Task" |
| update_task tool call | "Change task 2 title" | "Update Task" |
| delete_task tool call | "Delete task 3" | "Delete Task" |
| Greeting only | "hello" | null (sidebar: "New Conversation") |
| Greeting then meaningful | "hi" → "What tasks are due?" | "What tasks are due?" |
| Long message | 70+ character message | Truncated at word boundary <=50 chars |
| Title already set | Second tool call | Title unchanged |
| create_task with long title | Title >50 chars | Truncated at word boundary |
