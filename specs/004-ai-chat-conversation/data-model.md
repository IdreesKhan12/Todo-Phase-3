# Data Model: AI Chat & Conversation System

**Feature**: 004-ai-chat-conversation
**Date**: 2026-02-10

## Entities

### Conversation

Represents a chat session between a user and the AI assistant.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID (string) | Primary key | Unique conversation identifier |
| user_id | string | NOT NULL, indexed, FK → user.id | Owning user |
| created_at | datetime (UTC) | NOT NULL | When conversation was created |
| updated_at | datetime (UTC) | NOT NULL | Last message timestamp |

**Relationships**:
- Belongs to exactly one User (user_id → user.id)
- Has many Messages (one-to-many)

**Indexes**:
- Primary key on `id`
- Index on `user_id` (query all user conversations)
- Index on `(user_id, updated_at)` (list conversations sorted by
  recency)

**Validation Rules**:
- `user_id` MUST match an existing user
- `id` MUST be a valid UUID
- `updated_at` MUST be >= `created_at`

---

### Message

Represents a single exchange unit within a conversation.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID (string) | Primary key | Unique message identifier |
| conversation_id | string | NOT NULL, indexed, FK → conversation.id | Parent conversation |
| user_id | string | NOT NULL, indexed | Owning user (redundant for query isolation) |
| role | string | NOT NULL, CHECK IN ('user', 'assistant') | Message author role |
| content | text | NOT NULL, max 10,000 chars | Message text content |
| tool_calls | JSON (nullable) | Optional | Tool invocation metadata (for assistant messages) |
| created_at | datetime (UTC) | NOT NULL | When message was created |

**Relationships**:
- Belongs to exactly one Conversation (conversation_id →
  conversation.id)
- Belongs to one User (user_id → user.id)

**Indexes**:
- Primary key on `id`
- Index on `conversation_id` (fetch conversation history)
- Index on `(conversation_id, created_at)` (ordered history retrieval)
- Index on `user_id` (query isolation)

**Validation Rules**:
- `content` MUST NOT be empty or whitespace-only
- `content` MUST NOT exceed 10,000 characters
- `role` MUST be either 'user' or 'assistant'
- `conversation_id` MUST reference an existing conversation
- `user_id` MUST match the conversation's user_id

---

## Entity Relationship Diagram (textual)

```
User (existing)
  │
  ├── 1:N ──→ Conversation
  │              │
  │              └── 1:N ──→ Message
  │
  └── 1:N ──→ Task (existing)
```

---

## State Transitions

### Conversation Lifecycle

```
[Created] ──(first message)──→ [Active]
[Active]  ──(new message)────→ [Active] (updated_at refreshed)
```

No explicit "closed" or "archived" state. Conversations remain
queryable indefinitely.

### Message Lifecycle

```
[Created] ──(persisted)──→ [Stored]
```

Messages are immutable once created. No update or delete operations.

---

## Query Patterns

### Create Conversation
```sql
INSERT INTO conversation (id, user_id, created_at, updated_at)
VALUES (:id, :user_id, NOW(), NOW());
```

### Get Conversation by ID (with ownership check)
```sql
SELECT * FROM conversation
WHERE id = :conversation_id AND user_id = :user_id;
```

### Fetch Conversation History
```sql
SELECT * FROM message
WHERE conversation_id = :conversation_id AND user_id = :user_id
ORDER BY created_at ASC;
```

### Fetch Recent History (truncated)
```sql
SELECT * FROM message
WHERE conversation_id = :conversation_id AND user_id = :user_id
ORDER BY created_at ASC
LIMIT :max_messages;
```

### Persist Message
```sql
INSERT INTO message (id, conversation_id, user_id, role, content,
                     tool_calls, created_at)
VALUES (:id, :conversation_id, :user_id, :role, :content,
        :tool_calls, NOW());
```

### Update Conversation Timestamp
```sql
UPDATE conversation SET updated_at = NOW()
WHERE id = :conversation_id AND user_id = :user_id;
```

---

## SQLModel Definitions (reference for implementation)

```python
from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid
import pytz

class Conversation(SQLModel, table=True):
    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        primary_key=True
    )
    user_id: str = Field(index=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(pytz.UTC)
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(pytz.UTC)
    )

class Message(SQLModel, table=True):
    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        primary_key=True
    )
    conversation_id: str = Field(index=True)
    user_id: str = Field(index=True)
    role: str = Field(max_length=20)  # "user" or "assistant"
    content: str
    tool_calls: Optional[str] = Field(default=None)  # JSON string
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(pytz.UTC)
    )
```

---

## Migration Notes

- New tables only; no modifications to existing User or Task tables
- Tables should be created via `SQLModel.metadata.create_all(engine)`
  in the existing startup hook
- No data migration required (green-field tables)
- Existing `create_db_and_tables()` in
  `backend/src/services/database.py` will pick up new models
  automatically when they are imported
