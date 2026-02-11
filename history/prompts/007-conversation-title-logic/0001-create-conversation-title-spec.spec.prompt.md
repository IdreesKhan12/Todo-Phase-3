---
id: 0001
title: Create Conversation Title Spec
stage: spec
date: 2026-02-11
surface: agent
model: claude-opus-4-6
feature: 007-conversation-title-logic
branch: 007-conversation-title-logic
user: idrees_khan
command: /sp.specify
labels: ["spec", "conversation-title", "auto-generation", "sidebar", "backend-logic"]
links:
  spec: specs/007-conversation-title-logic/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/007-conversation-title-logic/spec.md
  - specs/007-conversation-title-logic/checklists/requirements.md
tests:
  - Spec quality checklist: 16/16 PASS
---

## Prompt

/sp.specify Professional Conversation Title Logic (Phase 3 – Spec 7)

Target audience:
- Authenticated users managing multiple chat conversations
- Sidebar conversation history component

Focus:
- Generate meaningful conversation titles automatically
- Avoid generic titles like "Chat"
- Improve conversation discoverability and UX clarity

Success criteria:
- Each conversation has a stored title field
- Greeting-only messages (e.g., "hello", "hi") are ignored for title generation
- Title is derived from the first meaningful user intent
- If an MCP tool is invoked first, title reflects the tool action
- Title is generated once and never auto-overwritten
- Sidebar displays conversation title instead of generic labels

Title generation rules (priority order):
1. If first MCP tool call occurs → derive title from tool context
2. If no tool call but meaningful user message exists → use first non-greeting message (50 char limit)
3. Fallback → "New Conversation"

Constraints:
- Title must be stored in Conversation database model
- Title generation occurs only if conversation.title is empty
- No additional AI API call for title generation
- Logic must be deterministic and backend-controlled

Not building:
- Manual rename feature
- AI-based summarization title
- Title regeneration on later messages
- Conversation categorization or tagging

## Response snapshot

Created feature spec with 3 user stories (all P1): (1) Auto-generated title from tool action — maps each tool to a title (create_task uses task title, list_tasks → "View Tasks", etc.), (2) Auto-generated title from meaningful message — ignores greetings, truncates at 50 chars, (3) Sidebar displays conversation titles with "New Conversation" fallback. 16 functional requirements (FR-001 through FR-016), 7 measurable success criteria, 5 edge cases, and assumptions section. No [NEEDS CLARIFICATION] markers — user description was fully specified. Quality checklist: 16/16 PASS.

## Outcome

- Impact: Complete feature specification for conversation title auto-generation with deterministic backend logic
- Tests: Quality checklist 16/16 PASS
- Files: 2 files created (spec.md, checklists/requirements.md)
- Next prompts: /sp.plan to generate architecture plan, then /sp.tasks
- Reflection: User provided exceptionally detailed requirements including exact title generation rules, priority order, constraints, and explicit non-goals. Zero clarification needed.

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Quality checklist 16/16 PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
