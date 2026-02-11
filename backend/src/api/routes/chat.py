import json
import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from ...models.conversation_model import (
    ChatRequest, ChatResponse, ToolCallData,
    ConversationRead, MessageRead, MAX_MESSAGE_LENGTH
)
from ...services.database import get_session
from ...services.chat_service import (
    create_conversation,
    get_conversation,
    get_conversations_by_user,
    get_messages,
    create_message,
    update_conversation_timestamp,
    update_conversation_title,
)
from ...services.title_service import generate_title
from ...auth.dependencies import get_current_user_id
from ...agent.agent_runner import run_agent

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    user_id: str,
    chat_request: ChatRequest,
    authenticated_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """Send a natural language message to the AI assistant."""
    # Validate user ownership
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User does not have access to this resource"
        )

    # Validate message content
    message = chat_request.message
    if not message or not message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty"
        )
    if len(message) > MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Message exceeds maximum length of {MAX_MESSAGE_LENGTH} characters"
        )

    # Resolve or create conversation
    conversation = None
    if chat_request.conversation_id:
        conversation = get_conversation(session, chat_request.conversation_id, user_id)
        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found"
            )
    else:
        conversation = create_conversation(session, user_id)

    # Fetch conversation history from DB
    history_messages = get_messages(session, conversation.id, user_id)

    # Build agent input from history
    agent_input = []
    for msg in history_messages:
        agent_input.append({"role": msg.role, "content": msg.content})
    agent_input.append({"role": "user", "content": message})

    # Persist user message
    user_msg = create_message(session, conversation.id, user_id, "user", message)

    # Execute AI agent
    try:
        response_text, tool_calls_list = await run_agent(
            messages=agent_input,
            user_id=user_id,
            conversation_id=conversation.id,
            message_id=user_msg.id,
        )
    except Exception:
        logger.exception("AI service error for conversation %s", conversation.id)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service temporarily unavailable"
        )

    # Persist assistant message with tool calls
    tool_calls_json = json.dumps(tool_calls_list) if tool_calls_list else None
    create_message(
        session, conversation.id, user_id, "assistant",
        response_text, tool_calls=tool_calls_json
    )

    # Generate title if not yet set (write-once)
    if conversation.title is None:
        title = generate_title(tool_calls_list, message)
        if title is not None:
            update_conversation_title(session, conversation.id, user_id, title)
            conversation.title = title

    # Update conversation timestamp
    update_conversation_timestamp(session, conversation.id, user_id)

    # Build response
    tool_call_data = [
        ToolCallData(
            tool_name=tc.get("tool_name", ""),
            arguments=tc.get("arguments", {}),
            result=tc.get("result", {}),
        )
        for tc in tool_calls_list
    ]

    return ChatResponse(
        conversation_id=conversation.id,
        response=response_text,
        tool_calls=tool_call_data,
        title=conversation.title,
    )


@router.get("/conversations", response_model=List[ConversationRead])
def list_conversations_endpoint(
    user_id: str,
    authenticated_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """List all conversations for the authenticated user."""
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User does not have access to this resource"
        )
    conversations = get_conversations_by_user(session, authenticated_user_id)
    return conversations


@router.get("/conversations/{conversation_id}/messages", response_model=List[MessageRead])
def get_conversation_messages_endpoint(
    user_id: str,
    conversation_id: str,
    authenticated_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """Retrieve message history for a conversation."""
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User does not have access to this resource"
        )

    # Verify conversation ownership
    conversation = get_conversation(session, conversation_id, authenticated_user_id)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    messages = get_messages(session, conversation_id, authenticated_user_id)
    return messages
