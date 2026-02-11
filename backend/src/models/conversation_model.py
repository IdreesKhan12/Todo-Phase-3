from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional, List
import uuid
import pytz


MAX_MESSAGE_LENGTH = 10000


class Conversation(SQLModel, table=True):
    """Conversation model representing a chat session between a user and the AI assistant."""
    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        primary_key=True
    )
    user_id: str = Field(max_length=255, index=True)
    title: Optional[str] = Field(default=None, max_length=50)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(pytz.UTC)
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(pytz.UTC)
    )


class ChatRequest(SQLModel):
    """Schema for incoming chat requests."""
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)
    conversation_id: Optional[str] = Field(default=None)


class ToolCallData(SQLModel):
    """Schema for tool call metadata."""
    tool_name: str
    arguments: dict = Field(default_factory=dict)
    result: dict = Field(default_factory=dict)


class ChatResponse(SQLModel):
    """Schema for chat endpoint responses."""
    conversation_id: str
    response: str
    tool_calls: List[ToolCallData] = Field(default_factory=list)
    title: Optional[str] = None


class ConversationRead(SQLModel):
    """Schema for returning conversation data."""
    id: str
    title: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class MessageRead(SQLModel):
    """Schema for returning message data."""
    id: str
    role: str
    content: str
    tool_calls: Optional[str] = None
    created_at: datetime
