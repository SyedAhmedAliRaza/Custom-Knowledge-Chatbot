import os
import time
import hashlib
from pinecone import Pinecone, ServerlessSpec
from langchain_pinecone import Pinecone as PineconeVectorStore

from config import (
    PINECONE_INDEX_NAME,
    PINECONE_CLOUD,
    PINECONE_REGION,
    PINECONE_METRIC,
    EMBEDDING_DIMENSION,
)


def init_pinecone() -> Pinecone:
    api_key = os.getenv("PINECONE_API_KEY")
    if not api_key:
        raise ValueError("PINECONE_API_KEY environment variable is not set.")

    return Pinecone(api_key=api_key)


def ensure_index_exists(pc: Pinecone) -> None:
    if not pc.has_index(PINECONE_INDEX_NAME):
        pc.create_index(
            name=PINECONE_INDEX_NAME,
            dimension=EMBEDDING_DIMENSION,
            metric=PINECONE_METRIC,
            spec=ServerlessSpec(cloud=PINECONE_CLOUD, region=PINECONE_REGION),
        )
        while not pc.describe_index(PINECONE_INDEX_NAME).status["ready"]:
            time.sleep(1)


def get_vector_store(pc: Pinecone, embeddings) -> PineconeVectorStore:
    index = pc.Index(PINECONE_INDEX_NAME)
    return PineconeVectorStore(index=index, embedding=embeddings)


def generate_chunk_id(doc) -> str:
    source = doc.metadata.get("source", "unknown")
    content = doc.page_content
    
    unique_parts = [source]
    
    if doc.metadata.get("type") == "excel":
        sheet = doc.metadata.get("sheet", "")
        row = doc.metadata.get("row", "")
        unique_parts.extend([str(sheet), str(row)])
        
    unique_parts.append(content)
    
    unique_str = "||".join(unique_parts)
    return hashlib.md5(unique_str.encode("utf-8")).hexdigest()


def add_documents(vector_store: PineconeVectorStore, documents: list) -> int:
    ids = [generate_chunk_id(doc) for doc in documents]
    vector_store.add_documents(documents, ids=ids)
    return len(documents)


def clear_index(pc: Pinecone) -> None:
    if pc.has_index(PINECONE_INDEX_NAME):
        index = pc.Index(PINECONE_INDEX_NAME)
        index.delete(delete_all=True)


def delete_document_by_source(pc: Pinecone, source: str) -> None:
    if pc.has_index(PINECONE_INDEX_NAME):
        index = pc.Index(PINECONE_INDEX_NAME)
        index.delete(filter={"source": {"$eq": source}})


def get_index_stats(pc: Pinecone) -> dict:
    if pc.has_index(PINECONE_INDEX_NAME):
        index = pc.Index(PINECONE_INDEX_NAME)
        stats = index.describe_index_stats()
        return {
            "total_vectors": stats.total_vector_count,
            "dimension": stats.dimension,
        }
    return {"total_vectors": 0, "dimension": 0}
