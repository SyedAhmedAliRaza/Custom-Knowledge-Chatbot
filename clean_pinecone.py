import os
from dotenv import load_dotenv
from pinecone import Pinecone
from config import PINECONE_INDEX_NAME

load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")

try:
    if not PINECONE_API_KEY:
        raise ValueError("PINECONE_API_KEY is not set in environment variables.")
    pc = Pinecone(api_key=PINECONE_API_KEY)
    index = pc.Index(PINECONE_INDEX_NAME)
    index.delete(delete_all=True)
    print("Successfully cleared Pinecone Vector Database.")
except Exception as e:
    print(f"Error clearing Pinecone: {e}")

