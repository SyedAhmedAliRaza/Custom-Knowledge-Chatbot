import os
from dotenv import load_dotenv
from vector_store import init_pinecone, clear_index
load_dotenv()
pc = init_pinecone()
print("Initialized")
clear_index(pc)
print("Cleared")
