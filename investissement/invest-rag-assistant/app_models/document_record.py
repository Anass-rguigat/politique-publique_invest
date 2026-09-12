"""SQLModel entity for ingested documents."""

from __future__ import annotations

import json
from sqlmodel import Field, SQLModel, Column
from sqlalchemy import String


class DocumentRecord(SQLModel, table=True):
    __tablename__ = "documents"

    document_id: str = Field(primary_key=True)
    source: str = Field(default="")
    filename: str = Field(default="")
    size: int = Field(default=0)
    content_type: str = Field(default="")
    version_hash: str = Field(default="")
    # Stored as JSON string in DB (column name chunk_ids)
    chunk_ids_json: str = Field(default="[]", sa_column=Column("chunk_ids", String, nullable=False))

    @property
    def chunk_ids(self) -> list[str]:
        try:
            data = json.loads(self.chunk_ids_json or "[]")
            return data if isinstance(data, list) else []
        except Exception:
            return []

    @chunk_ids.setter
    def chunk_ids(self, value: list[str] | None) -> None:
        self.chunk_ids_json = json.dumps(value or [])
