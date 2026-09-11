"""Format-specific document parsers for the ingestion pipeline."""

from __future__ import annotations

import csv
from io import StringIO
from pathlib import Path

from helpers.log import get_logger

from services.ingest_documents_service.document_loader.format import Format

logger = get_logger(__name__)

TEXT_EXTENSIONS = {".md", ".txt", ".html", ".htm"}
PDF_EXTENSIONS = {".pdf"}
WORD_EXTENSIONS = {".doc", ".docx"}
PPT_EXTENSIONS = {".ppt", ".pptx"}
EXCEL_EXTENSIONS = {".xls", ".xlsx"}
CSV_EXTENSIONS = {".csv"}


def detect_format(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".md":
        return Format.MARKDOWN.value
    return Format.PLAIN.value


def parse_file(path: Path) -> tuple[str, str]:
    """Parse a file and return (text_content, split_format)."""
    suffix = path.suffix.lower()

    if suffix in TEXT_EXTENSIONS:
        text = path.read_text(encoding="utf-8", errors="replace")
    elif suffix in PDF_EXTENSIONS:
        text = _parse_pdf(path)
    elif suffix in WORD_EXTENSIONS:
        text = _parse_word(path)
    elif suffix in PPT_EXTENSIONS:
        text = _parse_ppt(path)
    elif suffix in EXCEL_EXTENSIONS:
        text = _parse_excel(path)
    elif suffix in CSV_EXTENSIONS:
        text = _parse_csv(path)
    else:
        text = _parse_unstructured(path)

    text = text.strip()
    if not text:
        raise ValueError(f"No text could be extracted from '{path.name}'.")

    return text, detect_format(path)


def _parse_pdf(path: Path) -> str:
    from services.ingest_documents_service.document_loader.docling_parser import get_docling_pdf_parser

    logger.info("Parsing PDF with Docling OCR: %s", path.name)
    return get_docling_pdf_parser().parse_to_text(path)


def _parse_word(path: Path) -> str:
    try:
        from unstructured.partition.docx import partition_docx

        elements = partition_docx(filename=str(path))
        return "\n\n".join(str(element) for element in elements)
    except Exception as exc:
        logger.warning("partition_docx failed for %s: %s — trying auto partition", path.name, exc)
        return _parse_unstructured(path)


def _parse_ppt(path: Path) -> str:
    try:
        from unstructured.partition.pptx import partition_pptx

        elements = partition_pptx(filename=str(path))
        return "\n\n".join(str(element) for element in elements)
    except Exception as exc:
        logger.warning("partition_pptx failed for %s: %s — trying auto partition", path.name, exc)
        return _parse_unstructured(path)


def _parse_excel(path: Path) -> str:
    import pandas as pd

    sheets = pd.read_excel(path, sheet_name=None)
    parts: list[str] = []
    for sheet_name, frame in sheets.items():
        parts.append(f"Sheet: {sheet_name}\n{frame.to_csv(index=False)}")
    return "\n\n".join(parts)


def _parse_csv(path: Path) -> str:
    import pandas as pd

    for encoding in ("utf-8", "utf-8-sig", "latin-1"):
        try:
            frame = pd.read_csv(path, encoding=encoding)
            return frame.to_csv(index=False)
        except UnicodeDecodeError:
            continue

    with path.open(encoding="utf-8", errors="replace") as handle:
        reader = csv.reader(handle)
        buffer = StringIO()
        writer = csv.writer(buffer)
        for row in reader:
            writer.writerow(row)
        return buffer.getvalue()


def _parse_unstructured(path: Path) -> str:
    from unstructured.partition.auto import partition

    elements = partition(filename=str(path))
    return "\n\n".join(str(element) for element in elements)
