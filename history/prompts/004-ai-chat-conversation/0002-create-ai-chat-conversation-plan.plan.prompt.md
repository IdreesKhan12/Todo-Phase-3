---
id: 0002
title: Create AI Chat Conversation Plan
stage: plan
date: 2026-02-10
surface: agent
model: claude-opus-4-6
feature: 004-ai-chat-conversation
branch: 004-ai-chat-conversation
user: idrees_khan
command: /sp.plan
labels: ["plan", "phase-3", "ai-chat", "architecture", "openai-agents", "mcp", "fastapi"]
links:
  spec: specs/004-ai-chat-conversation/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/004-ai-chat-conversation/plan.md
  - specs/004-ai-chat-conversation/research.md
  - specs/004-ai-chat-conversation/data-model.md
  - specs/004-ai-chat-conversation/quickstart.md
  - specs/004-ai-chat-conversation/contracts/chat-api.md
  - specs/004-ai-chat-conversation/contracts/mcp-tool-interface.md
tests:
  - N/A
---

## Prompt

/sp.plan

Create:
- System architecture sketch (textual)
- Chat request lifecycle definition
- Agent execution flow
- Frontend ↔ backend integration contract
- Data persistence strategy
- Validation and testing checklist

Architecture sketch:
- ChatKit frontend UI
    → sends user message + optional conversation_id
- FastAPI backend
    → authenticates request (JWT)
    → retrieves or creates conversation
    → reconstructs conversation history
    → executes OpenAI Agent
    → persists assistant response
    → returns response payload
- OpenAI Agents SDK
    → intent interpretation
    → MCP tool selection
- Database (Neon PostgreSQL)
    → conversations table
    → messages table

Chat lifecycle flow:
1. User submits message in ChatKit UI
2. Frontend sends POST /api/{user_id}/chat
3. Backend validates JWT and user ownership
4. Backend resolves conversation_id
5. Backend fetches full conversation history
6. Backend appends user message
7. Agent is executed with:
   - conversation context
   - MCP tool interfaces
8. Agent generates assistant response
9. Backend persists assistant message
10. Backend returns:
    - conversation_id
    - assistant response
    - tool invocation metadata
11. Frontend renders messages (no state retained)

Agent execution strategy:
- Single stateless agent invocation per request
- Conversation context injected from database
- MCP tools exposed via tool interface only
- Agent forbidden from:
  - direct DB access
  - bypassing authorization
- Agent required to:
  - confirm actions
  - explain outcomes in natural language

Frontend integration decisions:
- Use ChatKit UI as a thin client
- Frontend holds no persistent chat state
- All conversation continuity handled server-side
- Frontend never calls MCP tools directly

Important decisions & tradeoffs:
- Stateless backend vs session-based memory
  - Chosen: Stateless
  - Tradeoff: Higher DB reads, stronger scalability
- Single agent vs multi-agent system
  - Chosen: Single agent
  - Tradeoff: Simpler reasoning, less orchestration overhead
- Non-streaming responses vs streaming
  - Chosen: Non-streaming
  - Tradeoff: Simpler integration, slower perceived response

Research & implementation approach:
- Implement database models first
- Implement chat endpoint
- Integrate OpenAI Agents SDK
- Attach MCP tool interfaces (no logic)
- Connect ChatKit frontend
- Validate end-to-end flow

Quality validation / testing strategy:
- Endpoint contract test
- Conversation persistence test
- Authorization test
- Agent behavior test
- Error handling test
- Statelessness test
- Acceptance criteria checklist

## Response snapshot

Created comprehensive implementation plan for AI Chat & Conversation System. Generated 6 artifacts: plan.md (architecture, lifecycle, agent strategy, project structure, design decisions, testing matrix), research.md (8 technology decisions with rationale), data-model.md (Conversation + Message entities with schemas and query patterns), chat-api.md (3 endpoints with request/response contracts), mcp-tool-interface.md (5 MCP tools interface contract), quickstart.md (setup and validation guide). Constitution check passes all 11 principles. Key decisions: stateless backend, single agent per request, non-streaming, MCPServerStdio transport, JSON tool_calls column, 50-message history truncation.

## Outcome

- Impact: Complete architecture plan ready for /sp.tasks
- Tests: N/A (planning phase)
- Files: plan.md, research.md, data-model.md, quickstart.md, contracts/chat-api.md, contracts/mcp-tool-interface.md
- Next prompts: /sp.tasks to generate implementation tasks from the plan
- Reflection: User provided detailed architecture sketch which aligned closely with research findings; minimal ambiguity to resolve

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Constitution check PASS (11/11 principles)
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
