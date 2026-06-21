import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Clock } from "lucide-react"
import Link from "next/link"

export default async function HistoryPage() {
  const session = await auth()
  
  const history = await prisma.chatHistory.findMany({
    where: {
      userId: session?.user?.id
    },
    orderBy: {
      createdAt: "desc"
    }
  })

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Clock className="text-primary w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Conversation History</h1>
          <p className="text-sm text-muted-foreground">View your past queries and AI predictions.</p>
        </div>
      </div>
      
      <Card className="flex-1 shadow-sm border-border/50 flex flex-col overflow-hidden">
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full">
            <Table>
              <TableHeader className="bg-secondary/50 sticky top-0">
                <TableRow>
                  <TableHead className="w-[150px] border-r border-border">Date & Time</TableHead>
                  <TableHead className="w-[30%] border-r border-border">Query / Input</TableHead>
                  <TableHead className="border-r border-border">AI Response / Prediction</TableHead>
                  <TableHead className="w-[100px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center h-32 text-muted-foreground">
                      No conversation history found. Start chatting to see your logs here.
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((chat) => (
                    <TableRow key={chat.id} className="border-b border-border/50">
                      <TableCell className="text-sm text-muted-foreground font-medium whitespace-nowrap border-r border-border">
                        {new Date(chat.createdAt).toLocaleString(undefined, { 
                          dateStyle: 'short', 
                          timeStyle: 'short' 
                        })}
                      </TableCell>
                      <TableCell className="text-sm font-medium border-r border-border">
                        {chat.query}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-pre-wrap border-r border-border">
                        {chat.response}
                      </TableCell>
                      <TableCell>
                        <Link href={`/chat?id=${chat.conversationId}`} className="text-primary hover:underline text-sm font-medium">
                          Open Chat
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
