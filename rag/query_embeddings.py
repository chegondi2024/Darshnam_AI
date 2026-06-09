#!/usr/bin/env python3
"""
Query the local FAISS index created by build_embeddings.py

Usage:
  python query_embeddings.py "where is pac 5 locker" --k 5

This script loads rag/index.faiss and rag/metadata.json and runs the query.
"""
import argparse
import json
from pathlib import Path
from sentence_transformers import SentenceTransformer
import numpy as np
import faiss

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / 'rag'
MODEL_NAME = 'all-MiniLM-L6-v2'

def load_index():
    idx_path = OUT_DIR / 'index.faiss'
    meta_path = OUT_DIR / 'metadata.json'
    if not idx_path.exists() or not meta_path.exists():
        raise FileNotFoundError('Index or metadata missing. Run build_embeddings.py first')
    index = faiss.read_index(str(idx_path))
    with open(meta_path, 'r', encoding='utf-8') as fh:
        metadata = json.load(fh)
    return index, metadata

def query(q, k=5):
    model = SentenceTransformer(MODEL_NAME)
    emb = model.encode([q], convert_to_numpy=True, normalize_embeddings=True)
    index, metadata = load_index()
    D, I = index.search(emb, k)
    results = []
    for dist, idx in zip(D[0], I[0]):
        if idx < 0 or idx >= len(metadata):
            continue
        meta = metadata[idx]
        results.append({'score': float(dist), 'doc_id': meta.get('doc_id'), 'source': meta.get('source_file'), 'text': meta.get('text')})
    return results

def main():
    p = argparse.ArgumentParser()
    p.add_argument('query', type=str)
    p.add_argument('--k', type=int, default=5)
    args = p.parse_args()
    res = query(args.query, k=args.k)
    print(json.dumps(res, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
