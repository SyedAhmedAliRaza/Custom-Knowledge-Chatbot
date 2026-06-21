"""
Vector Store Module
Manages Pinecone initialization, index creation, document upserting, and retrieval.
"""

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
    """
    Initialize the Pinecone client using the API key from environment variables.
    
    Returns:
        Pinecone client instance
    
    Raises:
        ValueError: If PINECONE_API_KEY is not set
    """
    api_key = os.getenv("PINECONE_API_KEY")
    if not api_key:
        raise ValueError("PINECONE_API_KEY environment variable is not set.")

    return Pinecone(api_key=api_key)


def ensure_index_exists(pc: Pinecone) -> None:
    """
    Create the Pinecone serverless index if it doesn't already exist.
    Waits for the index to be ready before returning.
    
    Args:
        pc: Pinecone client instance
    """
    if not pc.has_index(PINECONE_INDEX_NAME):
        pc.create_index(
            name=PINECONE_INDEX_NAME,
            dimension=EMBEDDING_DIMENSION,
            metric=PINECONE_METRIC,
            spec=ServerlessSpec(cloud=PINECONE_CLOUD, region=PINECONE_REGION),
        )
        # Wait for the index to be ready
        while not pc.describe_index(PINECONE_INDEX_NAME).status["ready"]:
            time.sleep(1)


def get_vector_store(pc: Pinecone, embeddings) -> PineconeVectorStore:
    """
    Get a PineconeVectorStore instance connected to the index.
    
    Args:
        pc: Pinecone client instance
        embeddings: Embedding model instance (e.g., HuggingFaceEmbeddings)
    
    Returns:
        PineconeVectorStore instance
    """
    index = pc.Index(PINECONE_INDEX_NAME)
    return PineconeVectorStore(index=index, embedding=embeddings)


def generate_chunk_id(doc) -> str:
    """
    Generate a deterministic ID for a chunk based on its content, metadata, and source.
    This prevents duplicate entries in Pinecone if the same file is uploaded multiple times.
    
    Args:
        doc: LangChain Document object
        
    Returns:
        A unique MD5 hash string representing the document chunk.
    """
    source = doc.metadata.get("source", "unknown")
    content = doc.page_content
    
    # Base unique string
    unique_parts = [source]
    
    # If Excel, include sheet and row index
    if doc.metadata.get("type") == "excel":
        sheet = doc.metadata.get("sheet", "")
        row = doc.metadata.get("row", "")
        unique_parts.extend([str(sheet), str(row)])
        
    # Include content
    unique_parts.append(content)
    
    # Join with separator and compute hash
    unique_str = "||".join(unique_parts)
    return hashlib.md5(unique_str.encode("utf-8")).hexdigest()


def add_documents(vector_store: PineconeVectorStore, documents: list) -> int:
    """
    Upsert documents into the Pinecone vector store using deterministic IDs.
    
    Args:
        vector_store: PineconeVectorStore instance
        documents: List of LangChain Document objects (already chunked)
    
    Returns:
        Number of documents added
    """
    ids = [generate_chunk_id(doc) for doc in documents]
    vector_store.add_documents(documents, ids=ids)
    return len(documents)


def clear_index(pc: Pinecone) -> None:
    """
    Delete all vectors from the Pinecone index.
    
    Args:
        pc: Pinecone client instance
    """
    if pc.has_index(PINECONE_INDEX_NAME):
        index = pc.Index(PINECONE_INDEX_NAME)
        index.delete(delete_all=True)


def delete_document_by_source(pc: Pinecone, source: str) -> None:
    """
    Delete all vectors from Pinecone that belong to a specific source document.
    
    Args:
        pc: Pinecone client instance
        source: The filename/source to delete
    """
    if pc.has_index(PINECONE_INDEX_NAME):
        index = pc.Index(PINECONE_INDEX_NAME)
        # Pinecone supports metadata filtering for deletions
        index.delete(filter={"source": {"$eq": source}})


def get_index_stats(pc: Pinecone) -> dict:
    """
    Get statistics about the Pinecone index.
    
    Args:
        pc: Pinecone client instance
    
    Returns:
        Dictionary with index statistics (total_vector_count, dimension, etc.)
    """
    if pc.has_index(PINECONE_INDEX_NAME):
        index = pc.Index(PINECONE_INDEX_NAME)
        stats = index.describe_index_stats()
        return {
            "total_vectors": stats.total_vector_count,
            "dimension": stats.dimension,
        }
    return {"total_vectors": 0, "dimension": 0}
