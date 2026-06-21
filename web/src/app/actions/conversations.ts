"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"

export async function getConversations() {
  const session = await auth()
  if (!session?.user?.id) return []

  return await prisma.conversation.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: 'desc' },
    include: {
      _count: {
        select: { chats: true }
      }
    }
  })
}

export async function getConversationChats(conversationId: string) {
  const session = await auth()
  if (!session?.user?.id) return []

  return await prisma.chatHistory.findMany({
    where: { 
      conversationId: conversationId,
      userId: session.user.id 
    },
    orderBy: { createdAt: 'asc' }
  })
}
