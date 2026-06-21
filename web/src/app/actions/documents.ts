"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { revalidatePath } from "next/cache"

export async function saveDocumentMetadata(filename: string, size: number) {
  const session = await auth()
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }

  // Check if document already exists for this user to avoid duplicates
  const existing = await prisma.document.findFirst({
    where: {
      userId: session.user.id,
      name: filename,
    }
  })

  if (!existing) {
    await prisma.document.create({
      data: {
        userId: session.user.id,
        name: filename,
        size: size,
      }
    })
  }
  
  revalidatePath("/data")
  return { success: true }
}

export async function getDocuments() {
  const session = await auth()
  if (!session?.user?.id) {
    return []
  }

  return await prisma.document.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  })
}

export async function deleteDocument(id: string, filename: string) {
  const session = await auth()
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }

  // Delete from Prisma
  await prisma.document.delete({
    where: { id, userId: session.user.id }
  })

  // Delete from Pinecone via FastAPI
  try {
    const res = await fetch("http://127.0.0.1:8000/delete_document", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ filename })
    })
    
    if (!res.ok) {
      console.error("Failed to delete from vector database")
    }
  } catch (error) {
    console.error("Error communicating with backend:", error)
  }

  revalidatePath("/data")
  return { success: true }
}
