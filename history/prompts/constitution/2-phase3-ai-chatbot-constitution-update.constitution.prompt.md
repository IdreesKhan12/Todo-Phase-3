---
id: 2
title: Phase 3 AI Chatbot Constitution Update
stage: constitution
date: 2026-02-10
surface: agent
model: claude-opus-4-6
feature: none
branch: main
user: idrees_khan
command: /sp.constitution
labels: ["constitution", "phase-3", "ai-chatbot", "mcp", "openai-agents"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - N/A
---

## Prompt

/sp.constitution — Phase 3 Update
(Extension to existing Phase 2 Constitution)

Phase: Phase III — AI-Powered Todo Chatbot

Purpose:
Extend the existing authenticated, multi-user todo application with an AI-powered conversational interface that allows users to manage tasks using natural language. This phase introduces OpenAI Agents SDK and MCP (Model Context Protocol) while preserving stateless backend services and strict user isolation.

Additive core principles (Phase 3):
- AI actions must be tool-mediated: The AI agent may reason freely but must perform all task operations exclusively via MCP tools
- Stateless AI services: No in-memory conversation or task state may be retained between requests
- Deterministic tooling: MCP tools must behave predictably, validate inputs, and produce structured outputs
- Clear responsibility boundaries: AI reasoning, tool execution, API routing, and persistence must remain strictly separated
- Safety by design: AI must not bypass authentication, authorization, or ownership checks

Phase-3 key standards:
- The chat system must be stateless per request
- Conversation state must be reconstructed from the database on every request
- All AI-initiated task mutations must go through MCP tools
- MCP tools must not call AI models
- AI agents must not directly access the database
- JWT authentication from Phase-2 remains mandatory
- User identity must be derived from verified JWT only
- Cross-user data access must be impossible at every layer

Architecture extensions:
- Frontend:
  - OpenAI ChatKit UI integrated into existing Next.js app
- Backend:
  - Python FastAPI chat endpoint (`POST /api/{user_id}/chat`)
  - OpenAI Agents SDK for agent logic
- MCP Server:
  - Official MCP SDK
  - Exposes task operations as callable tools
- Persistence:
  - Neon Serverless PostgreSQL
  - New tables: conversations, messages

Conversation management rules:
- Backend must not store conversation state in memory
- Each chat request must:
  1. Fetch conversation history from database
  2. Append new user message
  3. Execute AI agent with MCP tools
  4. Persist assistant response
- Conversation continuity must survive server restarts
- Tool calls must be logged and traceable

MCP tooling rules:
- Tools must be stateless and idempotent where applicable
- Tools must validate parameters strictly
- Tools must enforce user ownership at query level
- Tools must return structured JSON outputs
- Tool behavior must be independent of chat UI or agent prompts

AI agent behavior constraints:
- The agent must infer user intent from natural language
- The agent must select appropriate MCP tools based on intent
- The agent must confirm actions in friendly natural language
- The agent must handle errors gracefully (task not found, invalid input)
- The agent must never hallucinate task state

Development constraints (Phase-3):
- Agentic Dev Stack workflow remains mandatory:
  Spec → Plan → Tasks → Implementation
- Phase-3 specs must extend, not rewrite, Phase-2 functionality
- No manual code edits permitted
- Each Phase-3 spec must be independently reviewable
- MCP tools and AI logic must be specified separately

Testing & validation extensions:
- Natural language commands must consistently map to correct MCP tools
- Invalid or ambiguous commands must not mutate data
- Conversation history must be preserved accurately
- Tool execution results must match database state
- Unauthorized or invalid JWT requests must return 401
- Cross-user access attempts must fail deterministically

Phase-3 success criteria:
- Users can manage todos using natural language chat
- AI agent correctly interprets intent and invokes MCP tools
- MCP tools reliably modify persistent task data
- Conversation context persists across requests and restarts
- Backend remains stateless
- Security and user isolation from Phase-2 remain intact
- Full traceability from spec → plan → tasks → implementation
- Project passes hackathon review for AI architecture, MCP usage, and system correctness

## Response snapshot

Updated constitution from v1.1.0 to v1.2.0 (MINOR bump). Added 5 new core principles (VII–XI) covering AI Tool-Mediation, Stateless AI Services, Deterministic Tooling, Clear Responsibility Boundaries, and Safety by Design. Added new sections: Phase 3 Architecture Extensions, AI-Specific Security, AI Architecture Constraints (Conversation Management, MCP Tooling, AI Agent Behavior), and Phase 3 Testing & Validation. All Phase 2 principles and sections preserved unchanged. Sync Impact Report confirms no template updates required.

## Outcome

- Impact: Constitution extended with 5 AI/MCP principles and 4 new constraint sections for Phase 3
- Tests: N/A (governance document)
- Files: .specify/memory/constitution.md
- Next prompts: /sp.specify for Phase 3 feature specs (chat endpoint, MCP server, conversation persistence)
- Reflection: Clean additive update; no conflicts with Phase 2 principles

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Manual review PASS — no unresolved placeholders, all principles declarative and testable
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
