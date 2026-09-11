import re
import unicodedata

from services.ingest_documents_service.document import Document

ACRONYM_EXPANSIONS: dict[str, str] = {
    "micepp": (
        "Ministère de l'Investissement, de la Convergence et de l'Évaluation "
        "des Politiques Publiques MICEPP"
    ),
    "amdie": "Agence Marocaine de Développement des Investissements et des Exportations AMDIE",
    "cri": "Centres Régionaux d'Investissement CRI",
}

ENTITY_SIGNATURE_PHRASES: dict[str, list[str]] = {
    "micepp": [
        "convergence des politiques publiques",
        "climat des affaires",
        "ministere contribue a la politique nationale d'investissement",
        "centres regionaux d'investissement (cri)",
    ],
    "amdie": [
        "agence marocaine de developpement des investissements",
        "promotion des investissements et des exportations",
        "prospection d'investisseurs",
        "suivi post-investissement",
    ],
    "cri": [
        "interlocuteurs territoriaux majeurs pour les investisseurs",
        "accompagnement des porteurs de projets",
        "creation d'entreprises",
        "promotion economique de leur region",
    ],
}


def _normalize(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    return normalized.encode("ascii", "ignore").decode().lower()


def expand_search_queries(question: str) -> list[str]:
    """Build additional retrieval queries from acronyms and key phrases in the question."""
    queries = [question.strip()]
    normalized_question = _normalize(question)
    entities = _detect_entities(question)

    for acronym, expansion in ACRONYM_EXPANSIONS.items():
        if acronym in normalized_question and expansion not in queries:
            queries.append(expansion)

    if "ministere" in normalized_question and "investissement" in normalized_question:
        queries.append(ACRONYM_EXPANSIONS["micepp"])

    for entity in entities:
        for phrase in ENTITY_SIGNATURE_PHRASES.get(entity, [])[:2]:
            if phrase not in queries:
                queries.append(phrase)

    # Deduplicate while preserving order
    seen: set[str] = set()
    unique_queries: list[str] = []
    for query in queries:
        key = query.lower()
        if key not in seen:
            seen.add(key)
            unique_queries.append(query)
    return unique_queries


def _detect_entities(question: str) -> set[str]:
    normalized_question = _normalize(question)
    entities = set()

    for acronym in re.findall(r"\b[A-Z]{2,}\b", question):
        entities.add(acronym.lower())

    for acronym in ACRONYM_EXPANSIONS:
        if acronym in normalized_question:
            entities.add(acronym)

    if "ministere" in normalized_question and "investissement" in normalized_question:
        entities.add("micepp")

    return entities


def _keyword_overlap_score(question: str, text: str) -> float:
    normalized_question = _normalize(question)
    normalized_text = _normalize(text)

    score = 0.0
    question_tokens = {token for token in re.findall(r"[a-z0-9]{4,}", normalized_question)}

    for token in question_tokens:
        if token in normalized_text:
            score += 0.25

    for acronym in re.findall(r"\b[A-Z]{2,}\b", question):
        if acronym.lower() in normalized_text:
            score += 4.0

    for entity in _detect_entities(question):
        for phrase in ENTITY_SIGNATURE_PHRASES.get(entity, []):
            if phrase in normalized_text:
                score += 6.0

        expansion = ACRONYM_EXPANSIONS.get(entity, "")
        if expansion:
            expansion_tokens = [token for token in re.findall(r"[a-z0-9]{5,}", _normalize(expansion))]
            matched = sum(1 for token in expansion_tokens if token in normalized_text)
            score += matched * 0.75

    return score


def rerank_retrieved_chunks(
    question: str,
    contents: list[Document],
    sources: list[dict],
) -> tuple[list[Document], list[dict]]:
    """Re-rank chunks using semantic score plus keyword overlap with the question."""
    entities = _detect_entities(question)
    ranked: list[tuple[float, Document, dict]] = []

    for doc, source in zip(contents, sources, strict=False):
        semantic_score = float(source.get("score", 0))
        keyword_score = _keyword_overlap_score(question, doc.page_content)
        combined_score = semantic_score + (0.2 * keyword_score)

        if entities:
            normalized_text = _normalize(doc.page_content)
            entity_match = any(
                entity in normalized_text
                or any(phrase in normalized_text for phrase in ENTITY_SIGNATURE_PHRASES.get(entity, []))
                for entity in entities
            )
            if entity_match:
                combined_score += 10.0
            else:
                combined_score -= 4.0

        ranked.append((combined_score, doc, {**source, "rerank_score": round(combined_score, 3)}))

    ranked.sort(key=lambda item: item[0], reverse=True)

    reranked_contents = [item[1] for item in ranked]
    reranked_sources = [item[2] for item in ranked]
    return reranked_contents, reranked_sources
