EMBEDDING_MODEL = "all-MiniLM-L6-v2"
EMBEDDING_DIMENSION = 384

PINECONE_INDEX_NAME = "rag-chatbot"
PINECONE_CLOUD = "aws"
PINECONE_REGION = "us-east-1"
PINECONE_METRIC = "cosine"

LLM_MODEL = "openai/gpt-oss-120b"
LLM_TEMPERATURE = 0.3

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 100

TOP_K = 6

RAG_PROMPT_TEMPLATE = """You are a helpful and knowledgeable assistant. Answer the user's question based ONLY on the following context retrieved from the knowledge base.

If the context does not contain enough information to answer the question, clearly state: "I don't have enough information in the knowledge base to answer that question."

Do NOT make up information. Be concise and accurate.

Context:
{context}

Chat History:
{chat_history}

Question: {question}

Answer:"""
