Local RAG (FAISS + sentence-transformers)
======================================

This folder contains scripts to build a local FAISS vector index from the project's `src/data/*.js` files and to query it.

Requirements
------------

Install into a Python 3.10+ virtualenv:

```bash
python -m venv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Build index
-----------

Run:

```bash
python build_embeddings.py
```

This produces `rag/index.faiss`, `rag/metadata.json`, and `rag/embeddings.npy`.

Query
-----

Run a query from the command line:

```bash
python query_embeddings.py "pac 5 locker status" --k 5
```

The script returns the top-k matching document chunks with similarity scores.

Integration
-----------

You can call `query_embeddings.py` from your Node server (child_process) or run a small Flask wrapper to expose a `/rag/query` HTTP endpoint. For privacy and performance, run this service on the same machine as the app.
