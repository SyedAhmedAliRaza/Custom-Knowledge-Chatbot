"""
RAG Pipeline Module
Implements the complete Retrieval-Augmented Generation chain:
  Text Splitter → Embeddings → Retriever → Prompt → LLM → Output
"""

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from operator import itemgetter

from config import (
    EMBEDDING_MODEL,
    LLM_MODEL,
    LLM_TEMPERATURE,
    CHUNK_SIZE,
    CHUNK_OVERLAP,
    TOP_K,
    RAG_PROMPT_TEMPLATE,
)


def init_embeddings() -> HuggingFaceEmbeddings:
    """
    Initialize the HuggingFace embedding model.
    
    Uses all-MiniLM-L6-v2 (384 dimensions) — free, fast, runs locally.
    
    Returns:
        HuggingFaceEmbeddings instance
    """
    return HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )


def split_documents(documents: list) -> list:
    """
    Split documents into smaller chunks for embedding.
    
    Uses RecursiveCharacterTextSplitter with configurable chunk size and overlap.
    
    Args:
        documents: List of LangChain Document objects
    
    Returns:
        List of chunked Document objects
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    return text_splitter.split_documents(documents)


def _format_docs(docs: list) -> str:
    """
    Format retrieved documents into a single context string.
    
    Args:
        docs: List of retrieved Document objects
    
    Returns:
        Concatenated text of all documents separated by double newlines
    """
    return "\n\n".join(doc.page_content for doc in docs)


def build_rag_chain(vector_store, document_filters: list = None):
    """
    Build the complete RAG chain using LangChain LCEL.
    """
    search_kwargs = {"k": TOP_K}
    if document_filters:
        search_kwargs["filter"] = {"source": {"$in": document_filters}}

    # Step 1: Retriever
    retriever = vector_store.as_retriever(
        search_type="similarity",
        search_kwargs=search_kwargs,
    )

    # Step 2: Prompt template
    prompt = ChatPromptTemplate.from_template(RAG_PROMPT_TEMPLATE)

    # Step 3: LLM
    llm = ChatGroq(
        model=LLM_MODEL,
        temperature=LLM_TEMPERATURE,
    )

    # Step 4: RAG Chain (LCEL)
    rag_chain = (
        {
            "context": itemgetter("question") | retriever | _format_docs,
            "question": itemgetter("question"),
            "chat_history": itemgetter("chat_history"),
        }
        | prompt
        | llm
        | StrOutputParser()
    )

    return rag_chain


def build_retriever_chain(vector_store, document_filters: list = None):
    """
    Build a retriever-only chain that returns source documents.
    """
    search_kwargs = {"k": TOP_K}
    if document_filters:
        search_kwargs["filter"] = {"source": {"$in": document_filters}}
        
    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs=search_kwargs,
    )


def ask(vector_store, question: str, chat_history: str = "", document_filters: list = None) -> str:
    """
    Ask a question using a dynamically built RAG chain.
    """
    rag_chain = build_rag_chain(vector_store, document_filters)
    return rag_chain.invoke({
        "question": question,
        "chat_history": chat_history
    })


def get_source_documents(vector_store, question: str, document_filters: list = None) -> list:
    """
    Retrieve the source documents used for a given question.
    """
    retriever = build_retriever_chain(vector_store, document_filters)
    return retriever.invoke(question)
