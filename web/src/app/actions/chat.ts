"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"

export async function processChatQuery(formData: FormData, activeDocuments: string[] = [], conversationId?: string) {
  const session = await auth()
  
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const query = formData.get("query") as string
  if (!query) return { error: "Query cannot be empty" }

  try {
    let currentConversationId = conversationId;
    let chatHistoryStr = "";

    if (currentConversationId) {
      // Fetch past chats to feed into LLM
      const pastChats = await prisma.chatHistory.findMany({
        where: { conversationId: currentConversationId, userId: session.user.id },
        orderBy: { createdAt: 'asc' }
      });
      chatHistoryStr = pastChats.map(c => `User: ${c.query}\nAssistant: ${c.response}`).join("\n\n");
    } else {
      // Create new conversation
      const newConv = await prisma.conversation.create({
        data: {
          userId: session.user.id,
          title: query.slice(0, 50) + (query.length > 50 ? "..." : "")
        }
      });
      currentConversationId = newConv.id;
    }

    // Send to Python FastAPI backend
    const apiResponse = await fetch("http://127.0.0.1:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        query, 
        active_documents: activeDocuments,
        chat_history: chatHistoryStr
      })
    });
    
    if (!apiResponse.ok) {
      const errTxt = await apiResponse.text();
      return { error: `Python API Error: ${errTxt}` };
    }
    
    const data = await apiResponse.json();
    
    // Format response to save to db
    const responseText = data.answer;
    
    // Save to database
    const chat = await prisma.chatHistory.create({
      data: {
        userId: session.user.id,
        conversationId: currentConversationId,
        query,
        response: responseText,
      }
    })
    
    return { success: true, chat, sources: data.sources, conversationId: currentConversationId }
  } catch (error) {
    return { error: "Failed to process chat with backend." }
  }
}
