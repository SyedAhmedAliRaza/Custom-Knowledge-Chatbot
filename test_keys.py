import os
from dotenv import load_dotenv
load_dotenv()

print("Testing ChatGroq with openai/gpt-oss-120b model:")
try:
    from langchain_groq import ChatGroq
    llm = ChatGroq(model="openai/gpt-oss-120b")
    res = llm.invoke("Hello")
    print("Success:", res.content)
except Exception as e:
    print("Failed with:", type(e), e)

print("\nTesting ChatGroq with llama-3.3-70b-versatile model:")
try:
    llm = ChatGroq(model="llama-3.3-70b-versatile")
    res = llm.invoke("Hello")
    print("Success:", res.content)
except Exception as e:
    print("Failed with:", type(e), e)
