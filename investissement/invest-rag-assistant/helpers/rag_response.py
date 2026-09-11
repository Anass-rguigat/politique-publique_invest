import re

RAG_DEBUG_START = "Here are the retrieved text chunks"
ANSWER_MARKERS = ("**Answer:**", "Answer:", "Réponse:", "**Réponse:**")

EXTRACT_REFERENCE_PATTERN = re.compile(
    r"(?i)"
    r"(?:\b(en fonction de|selon|d['']?apr[eè]s)\s+l['']?extrait\s*[\d.]+\s*(?:du\s+contexte\s+documentaire)?"
    r"|\bextrait\s*[\d.]+\s*(?:du\s+contexte\s+documentaire)?"
    r"|\b(?:du\s+)?contexte\s+documentaire)"
    r",?\s*"
)
SEPARATOR_PATTERN = re.compile(r"^-{3,}\s*$", re.MULTILINE)
BOLD_ANSWER_PATTERN = re.compile(r"^\s*\*\*Answer:\*\*\s*", re.IGNORECASE | re.MULTILINE)


def sanitize_rag_answer(text: str) -> str:
    """Remove debug output, answer prefixes, and internal reference phrasing."""
    cleaned = text.strip()

    if RAG_DEBUG_START in cleaned:
        for marker in ANSWER_MARKERS:
            marker_index = cleaned.find(marker)
            if marker_index >= 0:
                cleaned = cleaned[marker_index + len(marker) :].lstrip()
                break
        else:
            return ""

    for marker in ANSWER_MARKERS:
        if cleaned.startswith(marker):
            cleaned = cleaned[len(marker) :].lstrip()

    cleaned = BOLD_ANSWER_PATTERN.sub("", cleaned)
    cleaned = SEPARATOR_PATTERN.sub("", cleaned)
    cleaned = EXTRACT_REFERENCE_PATTERN.sub("", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned)

    return cleaned.strip()
