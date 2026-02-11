from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
import uuid
import pytz


class Message(SQLModel, table=True):
    """Message model representing a single exchange unit within a conversation."""
    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        primary_key=True
    )
    conversation_id: str = Field(max_length=255, index=True)
    user_id: str = Field(max_length=255, index=True)
    role: str = Field(max_length=20)  # "user" or "assistant"
    content: str
    tool_calls: Optional[str] = Field(default=None)  # JSON string
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(pytz.UTC)
    )
