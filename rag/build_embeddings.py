#!/usr/bin/env python3
"""
Build embeddings from JS data files under src/data and store a FAISS index + metadata.

Usage:
  python build_embeddings.py

Outputs (rag/):
  - index.faiss        FAISS index (cosine / inner product on normalized vectors)
  - metadata.json      JSON list of document metadata (source, id, name, text)
  - embeddings.npy     (optional) raw embeddings array
"""
import json
from pathlib import Path
from sentence_transformers import SentenceTransformer
import numpy as np
import faiss
from rich.progress import track

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / 'src' / 'data'
OUT_DIR = ROOT / 'rag'
OUT_DIR.mkdir(parents=True, exist_ok=True)

MODEL_NAME = 'all-MiniLM-L6-v2'  # small, fast local embedder

def gather_documents():
    docs = []
    for f in sorted(DATA_DIR.glob('*.js')):
        text = f.read_text(encoding='utf-8')
        # crude split: split on object boundaries by looking for '{' that start entries
        # fallback: treat whole file as one document
        parts = []
        # Try a simple heuristic: split by '},' sequences where objects are adjacent
        if '},' in text:
            for chunk in text.split('},'):
                chunk = chunk.strip()
                if not chunk: continue
                # append closing brace for better readability
                if not chunk.endswith('}'): chunk = chunk + '}'
                parts.append(chunk)
        else:
            parts = [text]

        for i, p in enumerate(parts):
            # create a short id
            doc_id = f.name + f'::{i}'
            excerpt = ' '.join(p.split())[:2000]
            docs.append({
                'source_file': str(f.relative_to(ROOT)),
                'doc_id': doc_id,
                'text': excerpt
            })
    return docs

def embed_and_index(docs):
    model = SentenceTransformer(MODEL_NAME)
    texts = [d['text'] for d in docs]
    print(f'Embedding {len(texts)} chunks using {MODEL_NAME}...')
    embeddings = model.encode(texts, batch_size=32, show_progress_bar=True, convert_to_numpy=True, normalize_embeddings=True)

    dim = embeddings.shape[1]
    # FAISS index for inner product on normalized vectors equals cosine similarity
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)

    # Persist
    faiss.write_index(index, str(OUT_DIR / 'index.faiss'))
    np.save(OUT_DIR / 'embeddings.npy', embeddings)
    with open(OUT_DIR / 'metadata.json', 'w', encoding='utf-8') as fh:
        json.dump(docs, fh, ensure_ascii=False, indent=2)

    print('Saved index.faiss, embeddings.npy, metadata.json in', OUT_DIR)

def main():
    docs = gather_documents()
    if not docs:
        print('No documents found in', DATA_DIR)
        return
    embed_and_index(docs)

if __name__ == '__main__':
    main()
