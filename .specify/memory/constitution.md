<!-- SYNC IMPACT REPORT
Version change: 1.1.0 -> 1.2.0
Bump type: MINOR (new principles and sections added; no removals or redefinitions)

Modified principles: None renamed; all Phase 2 principles preserved as-is
Added principles:
  - VII. AI Tool-Mediation
  - VIII. Stateless AI Services
  - IX. Deterministic Tooling
  - X. Clear Responsibility Boundaries
  - XI. Safety by Design

Added sections:
  - AI Architecture Constraints
  - Conversation Management Rules
  - MCP Tooling Rules
  - AI Agent Behavior Constraints
  - Phase-3 Testing & Validation (appended to Quality Standards)

Removed sections: None

Templates requiring updates:
  - .specify/templates/plan-template.md — ✅ No updates needed
    (Constitution Check is dynamic; new principles will be picked up)
  - .specify/templates/spec-template.md — ✅ No updates needed
    (Template is feature-agnostic; Phase 3 specs will reference constitution)
  - .specify/templates/tasks-template.md — ✅ No updates needed
    (Task phases and parallel conventions are unchanged)
  - .specify/templates/commands/ — No command files found; N/A

Follow-up TODOs: None
-->

# Todo Full-Stack Web Application Constitution

## Core Principles

### I. Spec-Driven Development
All implementation must strictly follow approved specifications. No code
may be written without corresponding spec approval. Every feature and
change must originate from a documented requirement in the specification.

### II. Agentic Execution
Code is generated and modified only via Claude Code and Spec-Kit Plus.
No manual coding is permitted. All changes must be made through the
specified agentic development tools to ensure reproducibility and
compliance with the spec-driven approach.

### III. Deterministic Development
Same spec and inputs must produce consistent outputs. Development
process must be reproducible and deterministic, ensuring that identical
specifications result in identical implementations across different
environments and executions.

### IV. Security-First Design
Authentication, authorization, and data isolation are mandatory from the
start. All user data must be properly isolated, and all access must be
authenticated and authorized. Security controls are not add-ons but
fundamental architecture requirements.

### V. Separation of Concerns
Frontend, backend, database, and authentication responsibilities must be
clearly isolated. Each layer has distinct responsibilities: frontend
handles presentation, backend manages business logic, database maintains
persistence, and authentication provides security.

### VI. Reviewability
Every phase (spec, plan, tasks, implementation) must be auditable. All
changes must be traceable back to specific requirements, and all
implementations must be verifiable against their specifications.

### VII. AI Tool-Mediation
The AI agent may reason freely but MUST perform all task operations
exclusively via MCP tools. No direct database access, no inline
mutations, and no side-channel state changes are permitted. Every
user-visible action taken by the AI MUST route through a declared MCP
tool invocation.

### VIII. Stateless AI Services
No in-memory conversation or task state may be retained between
requests. Conversation state MUST be reconstructed from the database on
every request. The chat system MUST be stateless per request, and
conversation continuity MUST survive server restarts.

### IX. Deterministic Tooling
MCP tools MUST behave predictably, validate inputs strictly, and produce
structured JSON outputs. Tool behavior MUST be independent of chat UI or
agent prompts. Tools MUST be stateless and idempotent where applicable.

### X. Clear Responsibility Boundaries
AI reasoning, tool execution, API routing, and persistence MUST remain
strictly separated. MCP tools MUST NOT call AI models. AI agents MUST
NOT directly access the database. Each layer has a single, well-defined
responsibility.

### XI. Safety by Design
AI MUST NOT bypass authentication, authorization, or ownership checks.
User identity MUST be derived from verified JWT only. Cross-user data
access MUST be impossible at every layer. All AI-initiated mutations
MUST enforce user ownership at the query level.

## Technology Stack Constraints

### Architecture Requirements
- Frontend: Next.js 16+ using App Router pattern
- Backend: Python FastAPI with proper type hints
- ORM: SQLModel for database interactions
- Database: Neon Serverless PostgreSQL for persistence
- Authentication: Better Auth (JWT-based) for user management
- Communication: RESTful JSON APIs with proper HTTP semantics
- Authorization: Bearer token headers (Authorization: Bearer <JWT>)

### Phase 3 Architecture Extensions
- Chat UI: OpenAI ChatKit UI integrated into existing Next.js app
- Chat Backend: Python FastAPI chat endpoint
  (`POST /api/{user_id}/chat`)
- AI Agent: OpenAI Agents SDK for agent logic
- MCP Server: Official MCP SDK exposing task operations as callable tools
- New Persistence: conversations and messages tables in Neon PostgreSQL

### Technical Standards
- No manual coding: All code changes must be generated by agents
- REST correctness: APIs must follow RESTful conventions and proper
  HTTP semantics
- Persistent storage: All data must be stored in Neon Serverless
  PostgreSQL
- Multi-user isolation: Users must only access their own data
- JWT-based auth: All protected endpoints must require valid JWT tokens
- Environment parity: Secrets and configuration must be managed via
  environment variables
- Type safety: Strong typing across frontend, backend, and database
  models
- Validation: All inputs and outputs must be validated

## Security & Authorization Requirements

### Authentication Requirements
- All API routes require authentication after auth integration
- Requests without valid JWT must return 401 Unauthorized
- JWT signature must be verified using shared secret
  (BETTER_AUTH_SECRET)
- User identity must be derived from JWT, not client input
- Task ownership must be enforced at query level
- Token expiry must be respected

### Data Isolation
- Users can only access their own data
- Backend must filter data based on authenticated user identity
- Direct database access without authentication is prohibited
- API endpoints must validate user permissions for each operation

### AI-Specific Security
- AI agents MUST NOT bypass authentication or authorization
- All AI-initiated task mutations MUST go through MCP tools
- MCP tools MUST enforce user ownership at query level
- Cross-user access attempts via AI MUST fail deterministically
- User identity for AI operations MUST come from verified JWT only

## AI Architecture Constraints

### Conversation Management Rules
- Backend MUST NOT store conversation state in memory
- Each chat request MUST:
  1. Fetch conversation history from database
  2. Append new user message
  3. Execute AI agent with MCP tools
  4. Persist assistant response
- Conversation continuity MUST survive server restarts
- Tool calls MUST be logged and traceable

### MCP Tooling Rules
- Tools MUST be stateless and idempotent where applicable
- Tools MUST validate parameters strictly
- Tools MUST enforce user ownership at query level
- Tools MUST return structured JSON outputs
- Tool behavior MUST be independent of chat UI or agent prompts
- MCP tools MUST NOT call AI models

### AI Agent Behavior Constraints
- The agent MUST infer user intent from natural language
- The agent MUST select appropriate MCP tools based on intent
- The agent MUST confirm actions in friendly natural language
- The agent MUST handle errors gracefully (task not found, invalid input)
- The agent MUST NOT hallucinate task state

## Development Workflow Requirements

### Agentic Dev Stack Process
- Follow Agentic Dev Stack workflow strictly:
  1. Write specification document first
  2. Generate implementation plan based on spec
  3. Break plan into executable tasks
  4. Implement via Claude Code following the task list
- No skipping or merging of phases
- Each spec must be independently reviewable
- Each plan must map directly to its spec
- Each task must trace back to a plan item
- Phase-3 specs MUST extend, not rewrite, Phase-2 functionality
- MCP tools and AI logic MUST be specified separately

### Quality Standards
- API behavior must match documented endpoints
- Unauthorized access must be explicitly rejected
- Authenticated users must only see their own tasks
- CRUD operations must persist correctly in database
- Frontend must correctly reflect backend state
- Error states must be handled gracefully

### Phase 3 Testing & Validation
- Natural language commands MUST consistently map to correct MCP tools
- Invalid or ambiguous commands MUST NOT mutate data
- Conversation history MUST be preserved accurately
- Tool execution results MUST match database state
- Unauthorized or invalid JWT requests MUST return 401
- Cross-user access attempts MUST fail deterministically

## Governance

All development activities must comply with this constitution. Changes
to these principles require explicit approval and formal amendment
procedures. Every pull request and code review must verify
constitutional compliance. The constitution supersedes all other
development practices and guidelines. Use the spec-driven templates for
all development artifacts.

**Version**: 1.2.0 | **Ratified**: 2026-02-05 | **Last Amended**: 2026-02-10
