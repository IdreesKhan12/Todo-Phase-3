# Feature Specification: MCP Server & Task Tools

**Feature Branch**: `005-mcp-task-tools`
**Created**: 2026-02-10
**Status**: Draft
**Input**: User description: "MCP Server & Task Tools for Todo AI Chatbot (Phase 3 – Spec 5). Executing real task operations via MCP tools, persisting todo data in the database, enabling agent actions to produce real side effects."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create a Task via Chat (Priority: P1)

A user sends a natural language message like "Add a task to buy groceries" in the chat interface. The AI agent interprets the request, invokes the appropriate MCP tool to create the task in the database, and responds with confirmation that the task was created. The user can then see the new task in their task list on the dashboard.

**Why this priority**: This is the foundational operation — without task creation via chat, no other CRUD operations are meaningful. It proves the entire MCP pipeline works end-to-end.

**Independent Test**: Send "Create a task called Buy groceries" in the chat. Verify the task appears in the database and is visible on the dashboard task list.

**Acceptance Scenarios**:

1. **Given** an authenticated user in the chat interface, **When** the user sends "Add a task to buy groceries", **Then** a new task titled "Buy groceries" is created in the database under that user's account and the assistant confirms creation with the task details.
2. **Given** an authenticated user in the chat interface, **When** the user sends "Create a task called Finish report with description Write quarterly report by Friday", **Then** a task with the specified title and description is created and the assistant confirms both fields.
3. **Given** an authenticated user in the chat interface, **When** the user sends "Add a task" with no title, **Then** the assistant asks the user to provide a task title instead of creating an empty task.

---

### User Story 2 - List Tasks via Chat (Priority: P1)

A user asks the AI agent to show their tasks. The agent invokes the MCP tool to retrieve all tasks for that user from the database and presents them in a readable format.

**Why this priority**: Listing tasks is equally essential to creation — users need to see what they have before they can update or delete tasks. It validates read operations through the MCP pipeline.

**Independent Test**: Create several tasks via the dashboard, then ask "Show my tasks" in the chat. Verify the response lists all tasks accurately.

**Acceptance Scenarios**:

1. **Given** a user with 3 existing tasks, **When** the user sends "Show my tasks", **Then** the assistant lists all 3 tasks with their titles, completion status, and any due dates.
2. **Given** a user with no tasks, **When** the user sends "What are my tasks?", **Then** the assistant responds that the user has no tasks and suggests creating one.

---

### User Story 3 - Update a Task via Chat (Priority: P2)

A user asks the AI agent to modify an existing task — change the title, update the description, or set a due date. The agent identifies the correct task, invokes the update MCP tool, and confirms the changes.

**Why this priority**: Task modification is a natural follow-up to creation and listing. Users need to refine their tasks as plans change.

**Independent Test**: Create a task called "Draft email", then send "Rename my task Draft email to Send final email". Verify the task title changes in the database and dashboard.

**Acceptance Scenarios**:

1. **Given** a user with a task titled "Draft email", **When** the user sends "Change the title of Draft email to Send final email", **Then** the task title is updated in the database and the assistant confirms the change.
2. **Given** a user with a task titled "Buy groceries", **When** the user sends "Add a description to Buy groceries: Get milk, bread, and eggs", **Then** the task description is updated and the assistant confirms.
3. **Given** a user with no task matching the request, **When** the user sends "Update my task called Nonexistent", **Then** the assistant responds that no matching task was found.

---

### User Story 4 - Complete or Toggle a Task via Chat (Priority: P2)

A user asks the AI agent to mark a task as complete or incomplete. The agent invokes the appropriate MCP tool to toggle the task's completion status.

**Why this priority**: Task completion is a core workflow — it's how users track progress. It's grouped with update as P2 because users can also complete tasks via the dashboard.

**Independent Test**: Create a task, then send "Mark Buy groceries as done". Verify the task's completed status changes to true in the database.

**Acceptance Scenarios**:

1. **Given** a user with an incomplete task "Buy groceries", **When** the user sends "Mark Buy groceries as done", **Then** the task's completed status is set to true and the assistant confirms.
2. **Given** a user with a completed task "Buy groceries", **When** the user sends "Reopen Buy groceries", **Then** the task's completed status is set to false and the assistant confirms.

---

### User Story 5 - Delete a Task via Chat (Priority: P3)

A user asks the AI agent to remove a task. The agent invokes the delete MCP tool to permanently remove the task from the database.

**Why this priority**: Deletion is less frequent than other operations and is irreversible, making it a lower priority. Users can also delete tasks via the dashboard.

**Independent Test**: Create a task, then send "Delete my task Buy groceries". Verify the task is removed from the database.

**Acceptance Scenarios**:

1. **Given** a user with a task "Buy groceries", **When** the user sends "Delete Buy groceries", **Then** the task is removed from the database and the assistant confirms deletion.
2. **Given** a user who sends "Delete my task Nonexistent", **When** no matching task exists, **Then** the assistant responds that the task was not found.

---

### Edge Cases

- What happens when the user asks to create a task with a title longer than 255 characters? The tool rejects the request and the agent explains the character limit.
- What happens when the user asks to delete a task that belongs to another user? The tool returns no matching task (user-scoped query), and the agent says the task was not found.
- What happens when the database is temporarily unavailable? The tool returns an error, and the agent responds with a friendly message asking the user to try again.
- What happens when the user's message matches multiple tasks (e.g., "Mark my task as done" when multiple tasks exist)? The agent lists the matching tasks and asks the user to specify which one.
- What happens when the user asks the agent to perform an operation not supported by available tools (e.g., "Schedule a reminder for my task")? The agent explains that reminders are not currently supported.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST expose task management operations as MCP tools that the AI agent can discover and invoke.
- **FR-002**: The MCP server MUST provide a tool to create a new task given a user ID, title, and optional description and due date.
- **FR-003**: The MCP server MUST provide a tool to list all tasks for a given user ID.
- **FR-004**: The MCP server MUST provide a tool to update an existing task's title, description, due date, or completion status given a task ID and user ID.
- **FR-005**: The MCP server MUST provide a tool to delete a task given a task ID and user ID.
- **FR-006**: The MCP server MUST provide a tool to toggle a task's completion status given a task ID and user ID.
- **FR-007**: All MCP tools MUST scope every database query to the authenticated user's ID — no tool may access or modify another user's tasks.
- **FR-008**: All MCP tools MUST be stateless — each tool invocation is self-contained and does not depend on prior invocations.
- **FR-009**: The MCP server MUST NOT contain any conversational logic, natural language processing, or response formatting — it only performs data operations and returns structured results.
- **FR-010**: Tool results MUST return structured data that the agent can interpret — including success/failure status, affected task details, and descriptive error messages for failure cases.
- **FR-011**: The MCP server MUST use the existing database and task model — no new tables or schema changes are required.
- **FR-012**: The AI agent MUST be connected to the MCP server so that tools are available during chat conversations.
- **FR-013**: Tasks created or modified via chat MUST be immediately visible in the existing task list UI on the dashboard — no separate sync or refresh is required beyond a page reload.
- **FR-014**: The MCP server MUST validate all inputs before performing database operations — reject missing required fields, invalid formats, and out-of-range values.
- **FR-015**: MCP tool errors MUST be returned as structured error responses to the agent, not raised as exceptions that crash the agent runner.

### Key Entities

- **Task**: The existing task entity in the database. Key attributes: id (integer), title (string, required), description (string, optional), completed (boolean), user_id (string, required), due_date (string, optional), created_at (timestamp), updated_at (timestamp).
- **MCP Tool**: A callable operation exposed by the MCP server. Each tool has a name, description, input parameters schema, and returns a structured result.
- **MCP Server**: The server process that registers and serves MCP tools. Runs in-process with the backend and connects to the AI agent.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A task created via chat appears in the user's dashboard task list without any manual intervention beyond a page reload.
- **SC-002**: All five task operations (create, list, update, toggle, delete) are executable via natural language chat commands.
- **SC-003**: The agent's responses after tool execution accurately reflect the current database state — no stale or fabricated data.
- **SC-004**: No user can access or modify another user's tasks through the chat interface — all tool operations are user-scoped.
- **SC-005**: When a tool operation fails (e.g., task not found, invalid input), the user receives a helpful natural language explanation instead of a raw error.
- **SC-006**: The MCP tools operate statelessly — restarting the backend does not affect tool availability or correctness.

## Assumptions

- The existing Task model and database schema from Spec 1 are unchanged and sufficient for all MCP tool operations.
- The AI agent from Spec 4 is already operational with conversation management, and this spec only adds MCP tool connectivity.
- The existing task service layer contains reusable CRUD logic that the MCP tools can leverage.
- The MCP server runs in-process (same Python process as FastAPI) rather than as a separate service, simplifying deployment.
- The user_id is passed to each tool invocation as a parameter — the MCP server does not independently verify JWT tokens (authentication is handled at the API layer before the agent runs).

## Scope Boundaries

### In Scope
- MCP server setup and tool registration
- Five task tools: create, list, update, toggle, delete
- Connecting the MCP server to the existing AI agent
- Input validation within tools
- Structured error responses from tools

### Out of Scope
- Chat UI changes (Spec 4)
- Conversation memory or history (Spec 4)
- Natural language understanding (handled by the AI agent, not the MCP server)
- Scheduling, reminders, or recurring tasks
- Task sharing between users
- Bulk operations (create/delete multiple tasks at once)
- New database tables or schema migrations

## Dependencies

- **Spec 1** (Backend Task API): Provides the Task model, database schema, and task service layer.
- **Spec 4** (AI Chat & Conversation): Provides the AI agent, agent runner, and chat endpoint that will connect to the MCP server.
- **OpenAI Agents SDK**: Provides the MCP client integration for connecting the agent to MCP servers.
- **FastMCP**: Provides the MCP server framework for registering tools in Python.
