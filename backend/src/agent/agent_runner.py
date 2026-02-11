import json
import logging
from typing import Tuple, List, Dict, Any

from agents import Runner

from .agent_definition import create_agent

logger = logging.getLogger(__name__)


async def run_agent(
    messages: List[Dict[str, str]],
    user_id: str,
    conversation_id: str = "",
    message_id: str = ""
) -> Tuple[str, List[Dict[str, Any]]]:
    """Execute the AI agent with conversation history and return response + tool metadata.

    Args:
        messages: Conversation history as list of {"role": "...", "content": "..."} dicts.
        user_id: Authenticated user ID for logging and tool scoping.
        conversation_id: Conversation ID for traceability logging.
        message_id: Message ID for traceability logging.

    Returns:
        Tuple of (response_text, tool_calls_list)
    """
    try:
        agent = create_agent()

        # Inject user_id as a system message so the agent knows which user to scope tools to
        agent_messages = [
            {"role": "system", "content": f"The current authenticated user_id is: {user_id}. You MUST use this exact user_id in ALL tool calls."},
        ] + messages

        result = await Runner.run(agent, agent_messages)

        response_text = result.final_output or "I'm sorry, I couldn't process that request."

        tool_calls_list = _extract_tool_calls(result, user_id, conversation_id, message_id)

        return response_text, tool_calls_list

    except Exception as e:
        logger.error(
            "Agent execution failed: %s | user_id=%s conversation_id=%s message_id=%s",
            str(e), user_id, conversation_id, message_id
        )
        return (
            "I'm sorry, I'm having trouble processing your request right now. "
            "Please try again in a moment.",
            []
        )


def _extract_tool_calls(
    result,
    user_id: str,
    conversation_id: str,
    message_id: str
) -> List[Dict[str, Any]]:
    """Extract tool call metadata from agent result for persistence and response."""
    tool_calls = []

    if not hasattr(result, "new_items"):
        return tool_calls

    for item in result.new_items:
        if not hasattr(item, "raw_item"):
            continue

        raw = item.raw_item

        if hasattr(raw, "type") and raw.type == "function_call":
            tool_call = {
                "tool_name": getattr(raw, "name", "unknown"),
                "arguments": _safe_parse_json(getattr(raw, "arguments", "{}")),
                "result": {}
            }
            tool_calls.append(tool_call)

            logger.info(
                "Tool invoked: %s | args=%s | user_id=%s conversation_id=%s message_id=%s",
                tool_call["tool_name"],
                json.dumps(tool_call["arguments"]),
                user_id, conversation_id, message_id
            )

        elif hasattr(raw, "type") and raw.type == "function_call_output":
            output = getattr(raw, "output", "")
            if tool_calls:
                tool_calls[-1]["result"] = _safe_parse_json(output)

    return tool_calls


def _safe_parse_json(value: Any) -> Any:
    """Safely parse a JSON string, returning the original value if parsing fails."""
    if isinstance(value, str):
        try:
            return json.loads(value)
        except (json.JSONDecodeError, TypeError):
            return {"raw": value}
    if isinstance(value, dict):
        return value
    return {"raw": str(value)}
