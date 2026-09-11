"""
Entrypoint for invest-rag-assistant microservice.

Usage (from this directory, with virtualenv activated):
    python run.py
"""
import sys
from pathlib import Path

# Ensure the service directory is on sys.path so all modules resolve correctly.
SERVICE_DIR = Path(__file__).parent
if str(SERVICE_DIR) not in sys.path:
    sys.path.insert(0, str(SERVICE_DIR))

import uvicorn
from config import settings

if __name__ == "__main__":
    print(f"invest-rag-assistant listening on http://{settings.HOST}:{settings.PORT}")
    uvicorn.run(
        app="main:app",
        host=settings.HOST,
        port=settings.PORT,
        workers=1,
    )
