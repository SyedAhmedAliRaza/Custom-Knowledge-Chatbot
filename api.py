import os
from typing import List, Dict, Any
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import tempfile
import shutil

from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Import existing RAG logic
from document_loader import process_uploaded_files
from vector_store import init_pinecone, ensure_index_exists, get_vector_store, add_documents, clear_index, delete_document_by_source
from rag_pipeline import init_embeddings, split_documents, build_rag_chain, build_retriever_chain, ask, get_source_documents

app = FastAPI(title="RAG Backend API")

# Enable CORS for Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state for cached components (similar to Streamlit's @st.cache_resource)
class RAGState:
    def __init__(self):
        self.embeddings = None
        self.pc = None
        self.vector_store = None
        self.rag_chain = None
        self.retriever = None

state = RAGState()

def initialize_components():
    """Load core components lazily."""
    if not state.embeddings:
        state.embeddings = init_embeddings()
    if not state.pc:
        state.pc = init_pinecone()
        ensure_index_exists(state.pc)
    if not state.vector_store:
        state.vector_store = get_vector_store(state.pc, state.embeddings)

# Pydantic models for request/response
class ChatRequest(BaseModel):
    query: str
    active_documents: list[str] = []
    chat_history: str = ""

class SourceDoc(BaseModel):
    content: str
    source: str
    sheet: str = ""
    row: str = ""

class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceDoc]

@app.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    """Accepts files from the Next.js frontend, indexes them into Pinecone."""
    try:
        initialize_components()
        
        # We need to simulate the Streamlit uploaded_files object.
        # process_uploaded_files expects objects with .name and .read() methods.
        # UploadFile in FastAPI provides .filename and .file.read()
        
        # Save uploaded files temporarily to process them
        import io
        class TempUploadedFile(io.BytesIO):
            def __init__(self, filename, content):
                super().__init__(content)
                self.name = filename

        temp_files = []

        for file in files:
            content = await file.read()
            temp_files.append(TempUploadedFile(file.filename, content))
            
        # Step 3: Load documents
        documents = process_uploaded_files(temp_files)
        
        # Step 4: Split into chunks
        chunks = split_documents(documents)
        
        # We removed clear_index(state.pc) to allow documents to accumulate
        
        # Step 5: Index
        add_documents(state.vector_store, chunks)
        
        return {
            "success": True, 
            "message": "Files processed and indexed successfully",
            "docs_count": len(documents),
            "chunks_count": len(chunks)
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """Processes a user query and returns the RAG generated answer."""
    try:
        initialize_components()
        
        query = request.query
        filters = request.active_documents if request.active_documents else None
        
        # Generate answer
        answer = ask(state.vector_store, query, request.chat_history, filters)
        
        # Get sources
        source_docs = get_source_documents(state.vector_store, query, filters)
        sources = []
        for doc in source_docs:
            sources.append(SourceDoc(
                content=doc.page_content,
                source=doc.metadata.get("source", "Unknown"),
                sheet=doc.metadata.get("sheet", ""),
                row=str(doc.metadata.get("row", ""))
            ))
            
        return ChatResponse(answer=answer, sources=sources)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class DeleteRequest(BaseModel):
    filename: str

@app.post("/delete_document")
async def delete_document_endpoint(request: DeleteRequest):
    """Deletes all vectors associated with a specific filename."""
    try:
        initialize_components()
        delete_document_by_source(state.pc, request.filename)
        return {"success": True, "message": f"Deleted vectors for {request.filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
