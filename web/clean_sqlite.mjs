import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    const deletedHistory = await prisma.chatHistory.deleteMany({})
    const deletedConversations = await prisma.conversation.deleteMany({})
    const deletedDocs = await prisma.document.deleteMany({})
    const deletedUsers = await prisma.user.deleteMany({})
    
    console.log(`Successfully cleared SQLite Database.`)
    console.log(`- Deleted ${deletedHistory.count} chat messages`)
    console.log(`- Deleted ${deletedConversations.count} conversations`)
    console.log(`- Deleted ${deletedDocs.count} documents`)
    console.log(`- Deleted ${deletedUsers.count} users`)
  } catch (error) {
    console.error("Error clearing SQLite:", error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
