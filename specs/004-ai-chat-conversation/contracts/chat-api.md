# API Contract: Chat Endpoint

**Feature**: 004-ai-chat-conversation
**Date**: 2026-02-10

## POST /api/{user_id}/chat

Send a natural language message to the AI assistant.

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Authenticated user's ID |

### Request Headers

| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {jwt_token} | Yes |
| Content-Type | application/json | Yes |

### Request Body

```json
{
  "message": "Add a task called Buy groceries",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| message | string | Yes | 1–10,000 chars, not whitespace-only | User's natural language message |
| conversation_id | string (UUID) | No | Valid UUID if provided | Existing conversation to continue; omit to create new |

### Response: 200 OK

```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "response": "I've added a task called 'Buy groceries' to your list.",
  "tool_calls": [
    {
      "tool_name": "add_task",
      "arguments": {
        "title": "Buy groceries"
      },
      "result": {
        "id": 42,
        "title": "Buy groceries",
        "completed": false
      }
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| conversation_id | string (UUID) | The conversation this message belongs to |
| response | string | Assistant's natural language response |
| tool_calls | array | List of MCP tool invocations made during processing |
| tool_calls[].tool_name | string | Name of the MCP tool called |
| tool_calls[].arguments | object | Arguments passed to the tool |
| tool_calls[].result | object | Structured result from the tool |

### Response: 400 Bad Request

```json
{
  "detail": "Message cannot be empty"
}
```

Returned when:
- `message` is missing, empty, or whitespace-only
- `message` exceeds 10,000 characters
- `conversation_id` is not a valid UUID format

### Response: 401 Unauthorized

```json
{
  "detail": "Invalid or missing authentication token"
}
```

Returned when:
- No Authorization header provided
- JWT token is invalid or expired

### Response: 403 Forbidden

```json
{
  "detail": "User does not have access to this resource"
}
```

Returned when:
- JWT user_id does not match path user_id
- conversation_id belongs to a different user

### Response: 404 Not Found

```json
{
  "detail": "Conversation not found"
}
```

Returned when:
- conversation_id does not exist

### Response: 503 Service Unavailable

```json
{
  "detail": "AI service temporarily unavailable"
}
```

Returned when:
- AI agent execution fails
- Database is temporarily unavailable

---

## GET /api/{user_id}/conversations

List all conversations for the authenticated user.

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Authenticated user's ID |

### Request Headers

| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {jwt_token} | Yes |

### Response: 200 OK

```json
{
  "conversations": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "created_at": "2026-02-10T14:30:00Z",
      "updated_at": "2026-02-10T15:45:00Z"
    }
  ]
}
```

---

## GET /api/{user_id}/conversations/{conversation_id}/messages

Retrieve message history for a conversation.

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Authenticated user's ID |
| conversation_id | string (UUID) | Yes | Conversation to retrieve |

### Request Headers

| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {jwt_token} | Yes |

### Response: 200 OK

```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "messages": [
    {
      "id": "msg-001",
      "role": "user",
      "content": "Add a task called Buy groceries",
      "created_at": "2026-02-10T14:30:00Z"
    },
    {
      "id": "msg-002",
      "role": "assistant",
      "content": "I've added 'Buy groceries' to your task list.",
      "tool_calls": [
        {
          "tool_name": "add_task",
          "arguments": {"title": "Buy groceries"},
          "result": {"id": 42, "title": "Buy groceries"}
        }
      ],
      "created_at": "2026-02-10T14:30:05Z"
    }
  ]
}
```

### Response: 403 Forbidden

Returned when conversation belongs to a different user.

### Response: 404 Not Found

Returned when conversation_id does not exist.

---

## Security Contract

All endpoints enforce:
1. Valid JWT in Authorization header (401 if missing/invalid)
2. JWT user_id matches path user_id (403 if mismatch)
3. Conversation ownership verified against user_id (403 if not owner)
4. All database queries scoped to authenticated user_id
