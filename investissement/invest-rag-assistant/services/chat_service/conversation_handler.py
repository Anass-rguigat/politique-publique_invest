import re
from typing import Any

from chat_history import ChatHistory
from helpers.log import get_logger
from llm_providers.llamacpp_client import LlamaCppClient

from services.ingest_documents_service.document import Document

logger = get_logger(__name__)


async def refine_question(
    llm: LlamaCppClient, question: str, chat_history: ChatHistory, max_new_tokens: int = 128
) -> str:
    """Refine the question using chat history when available."""
    if not chat_history:
        return question

    logger.info("--- Refining the question based on the chat history... ---")
    conversation_awareness_prompt = llm.generate_refined_question_conversation_awareness_prompt(
        question, str(chat_history)
    )
    refined_question = await llm.async_generate_answer(conversation_awareness_prompt, max_new_tokens=max_new_tokens)

    if llm.model_settings.reasoning:
        refined_question = extract_content_after_reasoning(refined_question, llm.model_settings.reasoning_stop_tag)
        if refined_question == "":
            refined_question = question

    logger.info(f"--- Refined Question: {refined_question} ---")
    return refined_question


async def answer_with_combined_context(
    llm: LlamaCppClient,
    question: str,
    retrieved_contents: list[Document],
    max_new_tokens: int = 512,
) -> Any:
    """Generate a grounded answer from all retrieved chunks combined into one context block."""
    combined_context = "\n\n---\n\n".join(doc.page_content for doc in retrieved_contents)
    prompt = llm.generate_ctx_prompt(question=question, context=combined_context)
    logger.debug(f"--- Combined RAG prompt:\n {prompt} \n---")
    return await llm.async_start_answer_iterator_streamer(prompt, max_new_tokens=max_new_tokens)


def extract_content_after_reasoning(text: str, reasoning_stop_tag: str) -> str:
    """Extract text that follows the reasoning stop tag."""
    try:
        _, content = re.split(reasoning_stop_tag, text, maxsplit=1, flags=re.IGNORECASE)
        return content.strip()
    except ValueError:
        logger.warning(f"Reasoning stop tag '{reasoning_stop_tag}' not found in the text.")
        return ""
