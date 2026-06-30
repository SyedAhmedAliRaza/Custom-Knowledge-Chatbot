# Custom Knowledge Chatbot (RAG)

A powerful, production-grade Retrieval-Augmented Generation (RAG) system built with a **FastAPI** backend and a **Next.js 16** frontend. The chatbot allows users to upload custom documents (Excel, CSV, PDF, Word, Text, Markdown), index them in a **Pinecone Vector Database**, and engage in context-aware conversations powered by **LangChain** and **Groq LLM**.

---

## 🌟 Key Features

* **Multi-Format Document Ingestion**: Seamless parsing and chunking of `.xlsx`, `.xls`, `.csv`, `.pdf`, `.docx`, `.txt`, and `.md` files.
* **Granular Metadata Tracking**: Tracks document source, sheet names, and row indices for tabular files, allowing precision citation in responses.
* **Deterministic Chunking & Deduplication**: Generates content-hash IDs to prevent duplicate vectors in Pinecone upon re-upload.
* **Source Filtering**: Filter responses by selecting specific active documents from the knowledge base.
* **Chat History Management**: Full local chat history persistency using **Prisma** and **MongoDB**.
* **Modern Premium UI**: Sleek, fully responsive dashboard built with **Tailwind CSS v4**, **Framer Motion** animations, and Radix UI primitives.
* **User Authentication**: Integrated email-based login/signup flows via **NextAuth v5**.

---

## 🛠️ Technology Stack

### Backend
* **Language/Framework**: Python 3.10+, FastAPI
* **RAG Orchestrator**: LangChain (LCEL)
* **Embeddings**: HuggingFace (`all-MiniLM-L6-v2`, 384 dimensions)
* **Vector Store**: Pinecone (Serverless)
* **LLM Engine**: Groq (utilizing `openai/gpt-oss-120b` or custom models)
* **Document Parsing**: Pandas (Excel/CSV), PyPDF (PDF), python-docx (Word)

### Frontend
* **Language/Framework**: TypeScript, Next.js 16 (App Router), React 19
* **Database / ORM**: Prisma, MongoDB
* **Authentication**: NextAuth.js (v5 Beta)
* **Styling & Animations**: Tailwind CSS v4, Framer Motion
* **UI Components**: Lucide React, Radix UI

---

## 📂 Project Directory Structure

```text
├── api.py                   # FastAPI backend server endpoints
├── config.py                # Centralized Python backend configurations
├── document_loader.py       # Multi-format document loading logic
├── rag_pipeline.py          # LangChain RAG pipeline (retriever, prompts, chains)
├── vector_store.py          # Pinecone integration and vector operations
├── requirements.txt         # Python backend dependencies
├── .gitignore               # Root git ignore rules
├── sample_data/             # Folder for sample data inputs
└── web/                     # Next.js 16 Frontend
    ├── src/                 # App source code (pages, components, actions)
    ├── prisma/              # Prisma schema and migration configurations
    ├── public/              # Static assets (SVGs, icons)
    ├── package.json         # Node.js frontend dependencies
    └── tailwind.config.js   # Tailwind configurations
```

---

## ⚙️ Environment Configuration

You must create `.env` files in both the root directory (for Python backend) and the `web/` directory (for Next.js frontend).

### 1. Backend `.env` (Root Directory)
```env
PINECONE_API_KEY=your_pinecone_api_key
GROQ_API_KEY=your_groq_api_key
```

### 2. Frontend `.env` (`web/` Directory)
```env
DATABASE_URL="mongodb://localhost:27017/rag-chatbot"
NEXTAUTH_SECRET=your_nextauth_jwt_secret_key
NEXT_PUBLIC_API_URL="http://localhost:8000"
```

---

## 🚀 Setup & Installation

### 1. Run the Backend API

1. Navigate to the root directory.
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server using Uvicorn:
   ```bash
   uvicorn api:app --host 127.0.0.1 --port 8000 --reload
   ```

The backend documentation will be accessible at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 2. Run the Next.js Frontend

1. Navigate to the `web` directory:
   ```bash
   cd web
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Initialize the Prisma database:
   ```bash
   npx prisma db push
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the application.

---

## 🔒 Security Note

Never commit `.env` or local database (`.db`) files to version control. The repository has been pre-configured with a `.gitignore` to prevent these from being uploaded.
