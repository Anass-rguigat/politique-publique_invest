import time

from config import settings
from fastapi import WebSocket
from helpers.log import get_logger
from helpers.rag_response import sanitize_rag_answer
from helpers.rag_retrieval import expand_search_queries, rerank_retrieved_chunks
from schemas.chat import ChatRequest
from services.chat_service.conversation_handler import (
    answer_with_combined_context,
    extract_content_after_reasoning,
    refine_question,
)
from services.ingest_documents_service.document import Document

from api.deps import ChatHistoryDep, LlamaCppClientDep, VectorDatabaseDep

logger = get_logger(__name__)


def _merge_retrieved_results(
    *results: tuple[list[Document], list[dict]],
    limit: int,
) -> tuple[list[Document], list[dict]]:
    """Merge retrieval results from multiple queries, keeping the highest-scoring unique chunks."""
    merged: list[tuple[Document, dict]] = []
    seen: set[str] = set()

    for contents, sources in results:
        for doc, source in zip(contents, sources, strict=False):
            key = doc.page_content.strip()
            if not key or key in seen:
                continue
            seen.add(key)
            merged.append((doc, source))

    merged.sort(key=lambda item: item[1].get("score", 0), reverse=True)
    top = merged[:limit]
    if not top:
        return [], []
    contents, sources = zip(*top)
    return list(contents), list(sources)


async def stream_rag_response(
    websocket: WebSocket,
    llm_client: LlamaCppClientDep,
    query: ChatRequest,
    chat_history: ChatHistoryDep,
    index: VectorDatabaseDep,
):
    """
    Helper function to stream RAG responses token by token.
     Args:
        websocket (WebSocket): The WebSocket connection to send responses through.
        llm_client (LamaCppClientDep): The LLM client dependency for generating responses.
        query (ChatRequest): The chat request containing the user's query.
        chat_history (ChatHistoryDep): The chat history dependency to maintain conversation context.
        index (VectorDatabaseDep): The vector database dependency for retrieval.
    """
    try:
        start_time = time.time()
        full_response = ""

        refined_user_input = await refine_question(
            llm_client, query.text, chat_history=chat_history, max_new_tokens=settings.MAX_NEW_TOKENS
        )

        search_queries = expand_search_queries(query.text)
        if refined_user_input.strip().lower() not in {q.strip().lower() for q in search_queries}:
            search_queries.append(refined_user_input)

        search_results = [
            index.similarity_search_with_threshold(
                query=search_query,
                k=settings.RETRIEVAL_CANDIDATES,
                threshold=0.15,
            )
            for search_query in search_queries
        ]
        retrieved_contents, sources = _merge_retrieved_results(
            *search_results,
            limit=settings.RETRIEVAL_CANDIDATES,
        )
        retrieved_contents, sources = rerank_retrieved_chunks(query.text, retrieved_contents, sources)
        answer_contents = retrieved_contents[: settings.RAG_CONTEXT_CHUNKS]

        if answer_contents:
            logger.info(
                "RAG retrieval for %r: %s",
                query.text,
                [
                    {
                        "score": source.get("rerank_score", source.get("score")),
                        "preview": doc.page_content[:120],
                    }
                    for doc, source in zip(answer_contents, sources[: settings.RAG_CONTEXT_CHUNKS], strict=False)
                ],
            )
            streamer = await answer_with_combined_context(
                llm_client,
                query.text,
                answer_contents,
                settings.MAX_NEW_TOKENS,
            )
        else:
            await websocket.send_text(
                "Je n'ai trouvé aucun passage pertinent dans les documents indexés pour répondre à cette question."
            )
            chat_history.append(
                f"question: {query.text}, answer: Je n'ai trouvé aucun passage pertinent dans les documents indexés."
            )
            took = time.time() - start_time
            logger.info(f"\n--- Took {took:.2f} seconds ---")
            return

        sent_length = 0
        async for output in streamer:
            token = llm_client.parse_token(output)
            if token:
                full_response += token
                sanitized = sanitize_rag_answer(full_response)
                if len(sanitized) > sent_length:
                    await websocket.send_text(sanitized[sent_length:])
                    sent_length = len(sanitized)

        if llm_client.model_settings.reasoning:
            final_answer = extract_content_after_reasoning(full_response, llm_client.model_settings.reasoning_stop_tag)
            if final_answer == "":
                final_answer = "I wasn't able to provide the answer; Do you want me to try again?"
        else:
            final_answer = sanitize_rag_answer(full_response)

        chat_history.append(f"question: {query.text}, answer: {final_answer}")

        took = time.time() - start_time
        logger.info(f"\n--- Took {took:.2f} seconds ---")

    except Exception as exc:
        logger.exception("Error during RAG streaming: %s", exc)
        await websocket.send_text("Error during RAG streaming.")
