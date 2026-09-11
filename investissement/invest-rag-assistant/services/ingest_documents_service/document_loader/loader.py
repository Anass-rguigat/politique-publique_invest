import concurrent.futures
from pathlib import Path
from typing import Any

from config import settings
from helpers.log import get_logger
from tqdm import tqdm

from services.ingest_documents_service.document import Document
from services.ingest_documents_service.document_loader.parsers import parse_file

logger = get_logger(__name__)


class DirectoryLoader:
    """Load documents from a directory."""

    def __init__(
        self,
        path: Path,
        glob: str = "*",
        recursive: bool = False,
        show_progress: bool = False,
        use_multithreading: bool = False,
        max_concurrency: int = 4,
        **partition_kwargs: Any,
    ):
        self.path = path
        self.glob = glob
        self.recursive = recursive
        self.show_progress = show_progress
        self.use_multithreading = use_multithreading
        self.max_concurrency = max_concurrency
        self.partition_kwargs = partition_kwargs

    def load(self) -> list[Document]:
        """Load documents."""
        if not self.path.exists():
            raise FileNotFoundError(f"Directory not found: '{self.path}'")
        if not self.path.is_dir():
            raise ValueError(f"Expected directory, got file: '{self.path}'")

        docs: list[Document] = []
        items = self._collect_files()

        pbar = None
        if self.show_progress:
            pbar = tqdm(total=len(items))

        if self.use_multithreading:
            with concurrent.futures.ThreadPoolExecutor(max_workers=self.max_concurrency) as executor:
                list(executor.map(lambda item: self.load_file(item, docs, pbar), items))
        else:
            for item in items:
                self.load_file(item, docs, pbar)

        if pbar:
            pbar.close()

        return docs

    def _collect_files(self) -> list[Path]:
        allowed = {ext.lower() for ext in settings.ALLOWED_UPLOAD_EXTENSIONS}

        if self.glob != "*":
            paths = self.path.rglob(self.glob) if self.recursive else self.path.glob(self.glob)
            return [path for path in paths if path.is_file()]

        if self.recursive:
            paths = self.path.rglob("*")
        else:
            paths = self.path.iterdir()

        return [path for path in paths if path.is_file() and path.suffix.lower() in allowed]

    def load_file(self, doc_path: Path, docs: list[Document], pbar: Any | None) -> None:
        """Load document from the specified path."""
        if not doc_path.is_file():
            return

        try:
            logger.debug("Processing file: %s", doc_path)
            text, doc_format = parse_file(doc_path)
            docs.append(
                Document(
                    page_content=text,
                    metadata={
                        "source": str(doc_path),
                        "filename": doc_path.name,
                        "format": doc_format,
                        "extension": doc_path.suffix.lower(),
                    },
                )
            )
        except Exception as exc:
            logger.warning("Failed to parse %s: %s", doc_path, exc)
            raise
        finally:
            if pbar:
                pbar.update(1)


if __name__ == "__main__":
    root_folder = Path(__file__).resolve().parent.parent.parent.parent
    docs_path = root_folder / "docs"
    loader = DirectoryLoader(
        path=docs_path,
        recursive=True,
        use_multithreading=True,
        show_progress=True,
    )
    documents = loader.load()
    print(f"Loaded {len(documents)} documents.")
