"""PDF parsing with Docling and OCR support."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from functools import lru_cache
from pathlib import Path

from docling.backend.pypdfium2_backend import PyPdfiumDocumentBackend
from docling.datamodel.accelerator_options import AcceleratorDevice, AcceleratorOptions
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import (
    EasyOcrOptions,
    OcrAutoOptions,
    PdfPipelineOptions,
    TableFormerMode,
    TableStructureOptions,
)
from docling.document_converter import DocumentConverter, PdfFormatOption
from docling_core.types.doc import ImageRefMode

from config import settings


class OCREngine(str, Enum):
    EASY_OCR = "easy_ocr"
    NONE = "none"


@dataclass
class OCROptions:
    engine: OCREngine = field(default=OCREngine.EASY_OCR)
    do_ocr: bool = True
    do_table_structure: bool = True
    do_cell_matching: bool = True
    table_structure_mode: TableFormerMode = TableFormerMode.FAST
    generate_picture_images: bool = False
    generate_page_images: bool = False
    lang: list[str] | None = None
    force_full_page_ocr: bool = False

    def to_docling_pipeline_options(self) -> dict:
        return {
            "do_ocr": self.do_ocr,
            "do_table_structure": self.do_table_structure,
            "table_structure_options": TableStructureOptions(
                do_cell_matching=self.do_cell_matching,
                mode=self.table_structure_mode,
            ),
            "generate_picture_images": self.generate_picture_images,
            "generate_page_images": self.generate_page_images,
            "ocr_options": EasyOcrOptions(lang=self.lang or ["auto"], force_full_page_ocr=self.force_full_page_ocr)
            if self.engine == OCREngine.EASY_OCR
            else OcrAutoOptions(),
        }


class DoclingPdfParser:
    """Convert PDF files to markdown text using Docling with optional OCR."""

    def __init__(self, ocr_options: OCROptions) -> None:
        pipeline_kwargs = ocr_options.to_docling_pipeline_options()
        pipeline_options = PdfPipelineOptions(**pipeline_kwargs)
        pipeline_options.accelerator_options = AcceleratorOptions(
            num_threads=settings.OCR_NUM_THREADS,
            device=AcceleratorDevice.AUTO,
        )

        self.converter = DocumentConverter(
            format_options={
                InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options, backend=PyPdfiumDocumentBackend)
            }
        )

    def parse_to_text(self, file_path: Path) -> str:
        results = self.converter.convert_all(source=[str(file_path)], raises_on_error=False)
        for result in results:
            if result.document is not None:
                return result.document.export_to_markdown(
                    image_mode=ImageRefMode.PLACEHOLDER,
                    traverse_pictures=False,
                )
        return ""


@lru_cache(maxsize=1)
def get_docling_pdf_parser() -> DoclingPdfParser:
    ocr_options = OCROptions(
        engine=OCREngine.EASY_OCR if settings.OCR_ENABLED else OCREngine.NONE,
        do_ocr=settings.OCR_ENABLED,
        lang=settings.OCR_LANGUAGES,
        force_full_page_ocr=settings.OCR_FORCE_FULL_PAGE,
    )
    return DoclingPdfParser(ocr_options)
