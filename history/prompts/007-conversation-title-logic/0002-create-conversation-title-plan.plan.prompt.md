---
id: 0002
title: Create Conversation Title Plan
stage: plan
date: 2026-02-11
surface: agent
model: claude-opus-4-6
feature: 007-conversation-title-logic
branch: 007-conversation-title-logic
user: idrees_khan
command: /sp.plan
labels: ["plan", "conversation-title", "architecture", "backend", "title-generation"]
links:
  spec: specs/007-conversation-title-logic/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/007-conversation-title-logic/plan.md
  - specs/007-conversation-title-logic/research.md
  - specs/007-conversation-title-logic/data-model.md
  - specs/007-conversation-title-logic/contracts/api-changes.md
  - specs/007-conversation-title-logic/quickstart.md
tests:
  - Constitution check (pre-design): 11/11 PASS
  - Constitution check (post-design): 11/11 PASS
---

## Prompt

/sp.plan

Create:
- Database update to include title field in Conversation model
- Deterministic title generation service/module
- Tool-based title extraction logic
- Greeting filtering logic
- Integration into chat request lifecycle

Decisions needing documentation:
- Greeting detection strategy (keyword list vs pattern matching)
- Maximum title length (recommended: 50 characters)
- Tool-to-title mapping format
- When exactly title is generated in request cycle
- Fallback title value definition

Testing strategy:
- Conversation with greeting only → title = "New Conversation"
- Greeting + task creation → title = task title
- First action is list_tasks → title reflects list intent
- Title generated only once and not overwritten
- Sidebar displays stored title correctly
- Restart server → title persists in database

Technical details:
- Title generated during first meaningful interaction
- Logic executed only if conversation.title is empty
- Tool priority over plain text messages
- Backend-controlled logic (no frontend title generation)
- Organize work in phases: Schema Update → Title Logic Module → Chat Integration → Validation

## Response snapshot

Generated architecture plan with 4 implementation phases: (1) Schema Update — add nullable title column to Conversation model and title field to ConversationRead/ChatResponse schemas, (2) Title Generation Module — new title_service.py with greeting detection (frozen set), tool-to-title mapping (dict), word-boundary truncation, and write-once orchestrator, (3) Chat Integration — call generate_title() after agent execution if conversation.title is null, persist title, include in response, (4) Frontend Sidebar — display title as primary label, "New Conversation" fallback. 7 research decisions documented. Constitution check: 11/11 PASS (both pre and post-design). 5 files modified/created: 1 new (title_service.py), 3 backend modified, 1 frontend modified.

## Outcome

- Impact: Complete architecture plan for deterministic title generation with clear file-level change map
- Tests: Constitution check 11/11 PASS (pre and post)
- Files: 5 artifacts created (plan.md, research.md, data-model.md, contracts/api-changes.md, quickstart.md)
- Next prompts: /sp.tasks to generate task breakdown
- Reflection: Clean feature with no ambiguity. Small blast radius (5 files total). Title generation is pure functions — easily testable and deterministic.

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Constitution 11/11 PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
