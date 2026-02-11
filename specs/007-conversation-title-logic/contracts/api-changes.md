# API Contract Changes: Conversation Title Logic

**Feature**: 007-conversation-title-logic
**Date**: 2026-02-11

## Modified Endpoints

### POST /api/v1/users/{user_id}/chat

**Change**: Response now includes `title` field.

**Response** (ChatResponse — modified):
```json
{
  "conversation_id": "uuid-string",
  "response": "assistant message text",
  "tool_calls": [...],
  "title": "Buy groceries"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| conversation_id | string | Yes | Existing |
| response | string | Yes | Existing |
| tool_calls | array | Yes | Existing |
| **title** | **string or null** | **Yes** | **NEW: Current conversation title. null if no title generated yet.** |

**Behavior change**: After agent execution, if conversation has no title, the backend runs title generation logic and sets it. The generated (or existing) title is included in the response.

---

### GET /api/v1/users/{user_id}/conversations

**Change**: Each conversation in the response now includes `title` field.

**Response** (List[ConversationRead] — modified):
```json
[
  {
    "id": "uuid-string",
    "title": "Buy groceries",
    "created_at": "2026-02-11T10:00:00Z",
    "updated_at": "2026-02-11T10:05:00Z"
  },
  {
    "id": "uuid-string-2",
    "title": null,
    "created_at": "2026-02-11T09:00:00Z",
    "updated_at": "2026-02-11T09:00:00Z"
  }
]
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | Yes | Existing |
| **title** | **string or null** | **Yes** | **NEW: Conversation title. null means no title yet.** |
| created_at | datetime | Yes | Existing |
| updated_at | datetime | Yes | Existing |

---

### GET /api/v1/users/{user_id}/conversations/{conversation_id}/messages

**No changes.** Messages endpoint is unaffected.

## Frontend Contract Changes

### ConversationSummary Interface (ChatInterface.tsx)

**Before**:
```typescript
interface ConversationSummary {
  id: string;
  created_at: string;
  updated_at: string;
}
```

**After**:
```typescript
interface ConversationSummary {
  id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
}
```

### Sidebar Display Logic

```
IF conversation.title is not null:
  Display: conversation.title
  Secondary: date/time
ELSE:
  Display: "New Conversation"
  Secondary: date/time
```
