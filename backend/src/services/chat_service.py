from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime
import pytz

from ..models.conversation_model import Conversation
from ..models.message_model import Message


def create_conversation(session: Session, user_id: str) -> Conversation:
    """Create a new conversation for the user."""
    now = datetime.now(pytz.UTC)
    conversation = Conversation(
        user_id=user_id,
        created_at=now,
        updated_at=now
    )
    session.add(conversation)
    session.commit()
    session.refresh(conversation)
    return conversation


def get_conversation(session: Session, conversation_id: str, user_id: str) -> Optional[Conversation]:
    """Get a conversation by ID, scoped to user_id for ownership check."""
    statement = select(Conversation).where(
        Conversation.id == conversation_id,
        Conversation.user_id == user_id
    )
    return session.exec(statement).first()


def get_conversations_by_user(session: Session, user_id: str) -> List[Conversation]:
    """Get all conversations for a user, sorted by most recent first."""
    statement = (
        select(Conversation)
        .where(Conversation.user_id == user_id)
        .order_by(Conversation.updated_at.desc())
    )
    return list(session.exec(statement).all())


def get_messages(
    session: Session,
    conversation_id: str,
    user_id: str,
    limit: int = 50
) -> List[Message]:
    """Get messages for a conversation, scoped to user_id, ordered chronologically."""
    statement = (
        select(Message)
        .where(
            Message.conversation_id == conversation_id,
            Message.user_id == user_id
        )
        .order_by(Message.created_at.asc())
        .limit(limit)
    )
    return list(session.exec(statement).all())


def create_message(
    session: Session,
    conversation_id: str,
    user_id: str,
    role: str,
    content: str,
    tool_calls: Optional[str] = None
) -> Message:
    """Create a new message in a conversation."""
    message = Message(
        conversation_id=conversation_id,
        user_id=user_id,
        role=role,
        content=content,
        tool_calls=tool_calls,
        created_at=datetime.now(pytz.UTC)
    )
    session.add(message)
    session.commit()
    session.refresh(message)
    return message


def update_conversation_timestamp(session: Session, conversation_id: str, user_id: str) -> None:
    """Update the conversation's updated_at timestamp."""
    conversation = get_conversation(session, conversation_id, user_id)
    if conversation:
        conversation.updated_at = datetime.now(pytz.UTC)
        session.add(conversation)
        session.commit()


def update_conversation_title(session: Session, conversation_id: str, user_id: str, title: str) -> None:
    """Set the conversation title. Write-once — caller checks title is None before calling."""
    conversation = get_conversation(session, conversation_id, user_id)
    if conversation:
        conversation.title = title
        session.add(conversation)
        session.commit()
