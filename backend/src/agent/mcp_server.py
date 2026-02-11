"""MCP Server for Task Tools.

Exposes task CRUD operations as MCP tools for the AI agent.
Runs as a standalone script via stdio transport.
"""
import json
import logging
import sys
from pathlib import Path

from fastmcp import FastMCP
from sqlmodel import Session

# Add backend directory to path so imports work when run as subprocess
backend_dir = str(Path(__file__).resolve().parent.parent.parent)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from src.services.database import engine
from src.services import task_service
from src.models.task_model import TaskCreate, TaskUpdate, TaskToggle

logger = logging.getLogger(__name__)

mcp = FastMCP("TaskTools")


def _serialize_task(task) -> dict:
    """Convert a Task SQLModel instance to a JSON-serializable dict."""
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "completed": task.completed,
        "due_date": task.due_date,
        "created_at": task.created_at.isoformat() if task.created_at else None,
        "updated_at": task.updated_at.isoformat() if task.updated_at else None,
    }


@mcp.tool
def create_task(user_id: str, title: str, description: str = "", due_date: str = "") -> str:
    """Create a new task for a user. Requires a title. Optionally accepts a description and due date."""
    if not user_id:
        return json.dumps({"status": "error", "error": "user_id is required"})
    if not title or not title.strip():
        return json.dumps({"status": "error", "error": "Title is required and cannot be empty"})
    if len(title) > 255:
        return json.dumps({"status": "error", "error": "Title must be 255 characters or less"})
    if description and len(description) > 1000:
        return json.dumps({"status": "error", "error": "Description must be 1000 characters or less"})

    try:
        task_data = TaskCreate(
            title=title.strip(),
            description=description.strip() if description else None,
            user_id=user_id,
            due_date=due_date.strip() if due_date else None,
        )
        with Session(engine) as session:
            task = task_service.create_task(session, task_data)
            logger.info("Tool create_task: user_id=%s title=%s", user_id, title)
            return json.dumps({"status": "success", "task": _serialize_task(task)})
    except Exception as e:
        logger.error("Tool create_task failed: %s", str(e))
        return json.dumps({"status": "error", "error": f"Failed to create task: {str(e)}"})


@mcp.tool
def list_tasks(user_id: str) -> str:
    """List all tasks belonging to a user. Returns all tasks regardless of completion status."""
    if not user_id:
        return json.dumps({"status": "error", "error": "user_id is required"})

    try:
        with Session(engine) as session:
            tasks = task_service.get_tasks_by_user(session, user_id)
            logger.info("Tool list_tasks: user_id=%s count=%d", user_id, len(tasks))
            return json.dumps({
                "status": "success",
                "tasks": [_serialize_task(t) for t in tasks],
                "count": len(tasks),
            })
    except Exception as e:
        logger.error("Tool list_tasks failed: %s", str(e))
        return json.dumps({"status": "error", "error": f"Failed to list tasks: {str(e)}"})


@mcp.tool
def update_task(user_id: str, task_id: int, title: str = "", description: str = "", due_date: str = "") -> str:
    """Update an existing task's title, description, or due date. At least one field must be provided."""
    if not user_id:
        return json.dumps({"status": "error", "error": "user_id is required"})
    if task_id <= 0:
        return json.dumps({"status": "error", "error": "task_id must be a positive integer"})
    if not title and not description and not due_date:
        return json.dumps({"status": "error", "error": "At least one field (title, description, due_date) must be provided"})
    if title and len(title) > 255:
        return json.dumps({"status": "error", "error": "Title must be 255 characters or less"})
    if description and len(description) > 1000:
        return json.dumps({"status": "error", "error": "Description must be 1000 characters or less"})

    try:
        update_fields = {}
        if title:
            update_fields["title"] = title.strip()
        if description:
            update_fields["description"] = description.strip()
        if due_date:
            update_fields["due_date"] = due_date.strip()

        task_data = TaskUpdate(**update_fields)
        with Session(engine) as session:
            task = task_service.update_task(session, task_id, user_id, task_data)
            if not task:
                return json.dumps({"status": "error", "error": f"Task {task_id} not found or does not belong to this user"})
            logger.info("Tool update_task: user_id=%s task_id=%d", user_id, task_id)
            return json.dumps({"status": "success", "task": _serialize_task(task)})
    except Exception as e:
        logger.error("Tool update_task failed: %s", str(e))
        return json.dumps({"status": "error", "error": f"Failed to update task: {str(e)}"})


@mcp.tool
def toggle_task(user_id: str, task_id: int, completed: bool) -> str:
    """Mark a task as completed or reopen it. Set completed=true to complete, false to reopen."""
    if not user_id:
        return json.dumps({"status": "error", "error": "user_id is required"})
    if task_id <= 0:
        return json.dumps({"status": "error", "error": "task_id must be a positive integer"})

    try:
        task_toggle = TaskToggle(completed=completed)
        with Session(engine) as session:
            task = task_service.toggle_task_completion(session, task_id, user_id, task_toggle)
            if not task:
                return json.dumps({"status": "error", "error": f"Task {task_id} not found or does not belong to this user"})
            status = "completed" if completed else "reopened"
            logger.info("Tool toggle_task: user_id=%s task_id=%d completed=%s", user_id, task_id, completed)
            return json.dumps({"status": "success", "task": _serialize_task(task), "message": f"Task {status} successfully"})
    except Exception as e:
        logger.error("Tool toggle_task failed: %s", str(e))
        return json.dumps({"status": "error", "error": f"Failed to toggle task: {str(e)}"})


@mcp.tool
def delete_task(user_id: str, task_id: int) -> str:
    """Permanently delete a task. This action cannot be undone."""
    if not user_id:
        return json.dumps({"status": "error", "error": "user_id is required"})
    if task_id <= 0:
        return json.dumps({"status": "error", "error": "task_id must be a positive integer"})

    try:
        with Session(engine) as session:
            deleted = task_service.delete_task(session, task_id, user_id)
            if not deleted:
                return json.dumps({"status": "error", "error": f"Task {task_id} not found or does not belong to this user"})
            logger.info("Tool delete_task: user_id=%s task_id=%d", user_id, task_id)
            return json.dumps({"status": "success", "message": f"Task {task_id} deleted successfully"})
    except Exception as e:
        logger.error("Tool delete_task failed: %s", str(e))
        return json.dumps({"status": "error", "error": f"Failed to delete task: {str(e)}"})


if __name__ == "__main__":
    mcp.run()
