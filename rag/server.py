#!/usr/bin/env python3
"""
Lightweight Flask wrapper exposing a /rag/query endpoint.

Usage:
  python rag/server.py

Environment:
  RAG_MODEL - sentence-transformers model name (default: all-MiniLM-L6-v2)
  RAG_PORT  - port to serve on (default: 5100)

This service expects artifacts created by rag/build_embeddings.py in the same folder:
  - index.faiss
  - metadata.json
  - embeddings.npy (optional)

The endpoint accepts JSON: { "query": "...", "top_k": 5 }
and returns the top-k documents with scores.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import numpy as np

try:
    import faiss
    from sentence_transformers import SentenceTransformer
except Exception:
    faiss = None
    SentenceTransformer = None

app = Flask(__name__)
CORS(app)

ROOT = os.path.dirname(__file__)
MODEL_NAME = os.environ.get("RAG_MODEL", "all-MiniLM-L6-v2")
INDEX_PATH = os.path.join(ROOT, "index.faiss")
METADATA_PATH = os.path.join(ROOT, "metadata.json")

model = None
index = None
metadata = []

def load_resources():
    global model, index, metadata
    if SentenceTransformer is None or faiss is None:
        return
    if model is None:
        model = SentenceTransformer(MODEL_NAME)
    if index is None and os.path.exists(INDEX_PATH):
        index = faiss.read_index(INDEX_PATH)
    if os.path.exists(METADATA_PATH):
        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            try:
                metadata = json.load(f)
            except Exception:
                metadata = []

@app.route("/health")
def health():
    return jsonify({"ok": True, "ready": model is not None and index is not None})

@app.route("/rag/query", methods=["POST"])
def rag_query():
    data = request.get_json(force=True, silent=True) or {}
    query = data.get("query") or data.get("q")
    try:
        top_k = int(data.get("top_k", 5))
    except Exception:
        top_k = 5

    if not query:
        return jsonify({"ok": False, "error": "missing query"}), 400

    if SentenceTransformer is None or faiss is None:
        return jsonify({"ok": False, "error": "missing python deps (faiss / sentence-transformers)"}), 500

    # load lazily
    load_resources()
    if model is None or index is None:
        return jsonify({"ok": False, "error": "index or model not available on server"}), 500

    emb = model.encode([query], convert_to_numpy=True)
    emb = np.asarray(emb, dtype=np.float32)
    # If the index was built with normalized embeddings (IndexFlatIP), normalize query
    try:
        faiss.normalize_L2(emb)
    except Exception:
        pass

    D, I = index.search(emb, top_k)
    results = []
    for score, idx in zip(D[0].tolist(), I[0].tolist()):
        if idx < 0:
            continue
        item = metadata[idx] if idx < len(metadata) else {"id": idx, "text": None}
        results.append({"id": item.get("id", idx), "text": item.get("text", ""), "score": float(score)})

    return jsonify({"ok": True, "query": query, "results": results})

if __name__ == "__main__":
    load_resources()
    port = int(os.environ.get("RAG_PORT", 5100))
    print(f"Starting RAG server on http://127.0.0.1:{port} (model={MODEL_NAME})")
    app.run(host="127.0.0.1", port=port)
