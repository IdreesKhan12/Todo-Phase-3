# Research: AI Chat & Conversation System

**Feature**: 004-ai-chat-conversation
**Date**: 2026-02-10
**Status**: Complete

## Decision 1: AI Agent Framework

**Decision**: OpenAI Agents SDK (`openai-agents` Python package)

**Rationale**:
- Constitutional requirement: OpenAI Agents SDK specified in Phase 3
  architecture extensions
- Stateless runner pattern — `Runner.run_sync()` accepts full
  conversation history and returns result without retaining state
- Native MCP server integration via `MCPServerStdio`
- `result.to_input_list()` converts agent output to message list for
  database persistence
- `result.final_output` provides assistant text directly
- `result.new_items` provides tool call metadata for traceability

**Alternatives Considered**:
- LangChain: More complex, not specified in constitution
- Direct OpenAI API: No agent abstraction, manual tool orchestration
- Custom agent loop: Unnecessary engineering given SDK availability

**Key Code Pattern**:
```python
from agents import Agent, Runner, MCPServerStdio

agent = Agent(
    name="Todo Assistant",
    instructions="...",
    mcp_servers=[mcp_server]
)

# Stateless: pass full history, get result
result = await Runner.run(agent, conversation_history)
response_text = result.final_output
messages_for_db = result.to_input_list()
```

**Package**: `openai-agents` (pip install)
**Minimum Python**: 3.9+

---

## Decision 2: Chat Frontend Component

**Decision**: OpenAI ChatKit React (`@openai/chatkit-react`)

**Rationale**:
- Constitutional requirement: OpenAI ChatKit UI specified in Phase 3
  architecture extensions
- Provides `useChatKit` hook and `<ChatKit />` component
- Supports custom backend integration via `api.fetch` override
- Theming support for dark/light mode consistency with existing app
- Renders message list, input field, and send button

**Alternatives Considered**:
- Custom React chat components: More control but more development work
- Stream Chat (GetStream): Third-party, not specified in constitution
- @chatscope/chat-ui-kit-react: Popular but not the specified technology

**Integration Pattern**:
ChatKit is primarily designed for OpenAI-hosted backends. For our custom
FastAPI backend, we will use the `api.fetch` override to route messages
through our own chat endpoint. The component handles message rendering;
our backend handles AI execution and persistence.

**Package**: `@openai/chatkit-react` (npm install)

---

## Decision 3: MCP Server Implementation

**Decision**: FastMCP (`fastmcp` Python package) for tool definitions

**Rationale**:
- Pythonic decorator-based tool definition (`@mcp.tool()`)
- Auto-generates JSON Schema from Python type hints
- Compatible with OpenAI Agents SDK via `MCPServerStdio`
- Simpler than official `mcp` SDK for our use case
- Runs as stdio server, fitting the agent's MCP transport

**Alternatives Considered**:
- Official MCP SDK (`mcp`): Lower-level, requires manual schema
  definition
- Custom tool functions with `@function_tool`: Simpler but bypasses
  MCP architecture requirement

**Note**: MCP tool implementation is Spec 5 scope. This spec defines
the interface contract only. The MCP server will expose tools that the
agent discovers at runtime.

**Package**: `fastmcp` (pip install)

---

## Decision 4: Conversation Storage Strategy

**Decision**: SQLModel tables (Conversation, Message) in Neon PostgreSQL

**Rationale**:
- Consistent with existing database pattern (SQLModel ORM)
- Conversations and Messages map directly to spec entities
- Chronological message ordering via `created_at` timestamp
- User isolation enforced by `user_id` foreign key and query filters
- History reconstruction is a simple SELECT ordered by created_at

**Alternatives Considered**:
- Redis for conversation cache: Adds infrastructure, not persistent
- JSON blob storage: Loses queryability and relational integrity
- Separate conversation database: Unnecessary complexity

**Schema Pattern**:
```python
class Conversation(SQLModel, table=True):
    id: str = Field(primary_key=True)       # UUID
    user_id: str = Field(index=True)         # FK to user
    created_at: datetime
    updated_at: datetime

class Message(SQLModel, table=True):
    id: str = Field(primary_key=True)        # UUID
    conversation_id: str = Field(index=True) # FK to conversation
    user_id: str                             # Redundant for query isolation
    role: str                                # "user" | "assistant"
    content: str
    created_at: datetime
```

---

## Decision 5: Stateless Backend vs Session-Based Memory

**Decision**: Stateless backend (no in-memory conversation state)

**Rationale**:
- Constitutional requirement (Principle VIII): No in-memory state
  between requests
- Conversation history reconstructed from database on every request
- Enables horizontal scaling (any server instance can handle any
  request)
- Survives server restarts (state is in database, not memory)
- Higher database reads traded for stronger reliability and scalability

**Tradeoff**:
- Each request requires a database query to fetch conversation history
- Acceptable for a todo chat interface (low message volume per user)

---

## Decision 6: Single Agent vs Multi-Agent

**Decision**: Single stateless agent invocation per request

**Rationale**:
- Todo task management is a single-domain problem
- All tools (add, list, complete, delete, update) belong to the same
  context
- Single agent reduces orchestration complexity
- No handoff logic needed
- Simpler error handling and traceability

**Alternatives Considered**:
- Multi-agent with router: Overkill for 5 CRUD tools
- Specialized agents per tool: Unnecessary indirection

---

## Decision 7: Non-Streaming vs Streaming Responses

**Decision**: Non-streaming (synchronous request-response)

**Rationale**:
- Spec explicitly excludes streaming responses
- Simpler frontend-backend contract (single JSON response)
- Simpler error handling (complete response or error)
- Todo chat interactions are short (not long-form generation)
- Reduces implementation complexity significantly

**Tradeoff**:
- User waits for full response (up to 10 seconds per SC-001)
- Acceptable for todo task management interactions

---

## Decision 8: Message History Truncation

**Decision**: Most-recent-messages approach with configurable limit

**Rationale**:
- Spec assumption: truncate older messages to fit model context
- OpenAI models have token limits; full history may exceed them
- Most recent messages provide best context for task management
- Configurable limit (default: 50 messages) balances context and cost

**Implementation**:
- Fetch all messages, take last N (configurable)
- Always include system message (agent instructions)
- Truncated history still provides recent conversation context
