"use client"

import { useState, useRef, useEffect, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Upload, Send, FileText, CheckCircle2, Bot, User, Link as LinkIcon, ChevronLeft, ChevronRight, GripVertical } from "lucide-react"
import { processChatQuery } from "../../actions/chat"
import { saveDocumentMetadata, getDocuments } from "../../actions/documents"
import { getConversationChats } from "../../actions/conversations"
import { useSession } from "next-auth/react"
import ReactMarkdown from "react-markdown"
import { useSearchParams, useRouter } from "next/navigation"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  sources?: string[]
}

function ChatContent() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const router = useRouter()
  const conversationId = searchParams.get("id")

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: `Welcome to Custom AI Chatbot. Please upload or select your data sources on the left, and start chatting!`,
    }
  ])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])

  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true)
  const [pastDocuments, setPastDocuments] = useState<any[]>([])
  const [activeDocuments, setActiveDocuments] = useState<string[]>([])

  const scrollRef = useRef<HTMLDivElement>(null)

  // Load past chats and documents
  useEffect(() => {
    getDocuments().then(docs => setPastDocuments(docs)).catch(console.error)

    if (conversationId) {
      getConversationChats(conversationId).then(chats => {
        if (chats.length > 0) {
          const loadedMessages: Message[] = []
          chats.forEach(c => {
            loadedMessages.push({ id: `user-${c.id}`, role: 'user', content: c.query })
            loadedMessages.push({ id: `bot-${c.id}`, role: 'assistant', content: c.response })
          })
          setMessages(loadedMessages)
        }
      })
    } else {
      setMessages([{
        id: "1",
        role: "assistant",
        content: `Welcome to Custom AI Chatbot. Please upload or select your data sources on the left, and start chatting!`,
      }])
    }
  }, [conversationId])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files)
      setFiles(prev => [...prev, ...selectedFiles])

      const newFileNames = selectedFiles.map(f => f.name)
      setActiveDocuments(prev => [...new Set([...prev, ...newFileNames])])

      try {
        const formData = new FormData()
        selectedFiles.forEach(file => formData.append("files", file))

        const uploadRes = await fetch("http://127.0.0.1:8000/upload", {
          method: "POST",
          body: formData
        })

        if (!uploadRes.ok) throw new Error("Upload failed")

        for (const file of selectedFiles) {
          await saveDocumentMetadata(file.name, file.size)
        }

        // Refresh past documents
        getDocuments().then(docs => setPastDocuments(docs)).catch(console.error)
      } catch (err) {
        console.error("Failed to process files on backend", err)
      }
    }
  }

  const handleDragStart = (e: React.DragEvent, docName: string) => {
    e.dataTransfer.setData("text/plain", docName)
  }

  const handleDropToActive = (e: React.DragEvent) => {
    e.preventDefault()
    const docName = e.dataTransfer.getData("text/plain")
    if (docName && !activeDocuments.includes(docName)) {
      setActiveDocuments(prev => [...prev, docName])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const removeActiveDocument = (docName: string) => {
    setActiveDocuments(prev => prev.filter(d => d !== docName))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    const userMessage: Message = { id: Date.now().toString(), role: "user", content: query }
    setMessages(prev => [...prev, userMessage])
    setQuery("")
    setLoading(true)

    const formData = new FormData()
    formData.append("query", userMessage.content)

    const res = await processChatQuery(formData, activeDocuments, conversationId || undefined)

    if (res?.success && res.chat) {
      const botMessage: Message = {
        id: res.chat.id,
        role: "assistant",
        content: res.chat.response,
        sources: res.sources?.map((s: any) => `${s.source} ${s.sheet ? `(Sheet: ${s.sheet})` : ''}`) || []
      }
      setMessages(prev => [...prev, botMessage])
      if (!conversationId && res.conversationId) {
        // We started a new conversation, update URL
        router.push(`/chat?id=${res.conversationId}`)
      }
    } else {
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: res?.error || "Sorry, an error occurred while processing your request."
      }
      setMessages(prev => [...prev, errorMessage])
    }

    setLoading(false)
  }

  return (
    <div className="flex h-full p-4 gap-4 relative">
      {/* Left Panel Toggle Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
        className="absolute left-4 top-4 z-10 rounded-full h-8 w-8 shadow-sm border-border/50 bg-background/80 backdrop-blur-sm"
      >
        {isLeftPanelOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </Button>

      {/* Left Panel: Data Sources */}
      <div className={`flex flex-col gap-4 transition-all duration-300 ${isLeftPanelOpen ? "w-80" : "w-0 overflow-hidden opacity-0"}`}>
        <Card className="flex-1 shadow-sm border-border/50 bg-background/50 backdrop-blur-sm flex flex-col pt-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 translate-x-14">
              <FileText className="w-5 h-5 text-primary" />
              Document Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 flex-1 flex flex-col overflow-hidden">

            {/* Active Documents Drop Zone */}
            <div
              className="border-2 border-dashed border-primary/50 rounded-xl p-4 flex flex-col bg-primary/5 min-h-[120px]"
              onDrop={handleDropToActive}
              onDragOver={handleDragOver}
            >
              <h3 className="text-sm font-semibold mb-2 text-center">Active Documents</h3>
              {activeDocuments.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center my-auto">Drag past documents here to use them in this chat</p>
              ) : (
                <div className="space-y-2">
                  {activeDocuments.map((docName, i) => (
                    <div key={i} className="flex items-center justify-between bg-background p-2 rounded-lg border border-primary/30 shadow-sm text-xs">
                      <span className="truncate w-40 font-medium">{docName}</span>
                      <button onClick={() => removeActiveDocument(docName)} className="text-muted-foreground hover:text-destructive text-lg leading-none">&times;</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upload Area */}
            <div className="border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer relative">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-6 h-6 text-muted-foreground mb-2" />
              <p className="text-xs font-medium">Upload new files</p>
              <p className="text-[10px] text-muted-foreground mt-1">XLSX, CSV, TXT, MD, PDF, DOCX</p>
            </div>

            {/* Past Documents List */}
            <div className="flex-1 overflow-hidden flex flex-col">
              <h3 className="text-sm font-semibold mb-2">Past Documents</h3>
              <ScrollArea className="flex-1 pr-3">
                <div className="space-y-2">
                  {pastDocuments.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No past documents found.</p>
                  ) : (
                    pastDocuments.filter(doc => !activeDocuments.includes(doc.name)).map((doc, i) => (
                      <div
                        key={i}
                        draggable
                        onDragStart={(e) => handleDragStart(e, doc.name)}
                        className="flex items-center gap-2 bg-secondary/50 p-2 rounded-lg border border-border/50 cursor-grab active:cursor-grabbing hover:bg-secondary"
                      >
                        <GripVertical className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs truncate font-medium flex-1">{doc.name}</span>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            <div className="pt-2 mt-auto">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Pinecone Synced
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Panel: Chat Interface */}
      <Card className="flex-1 flex flex-col shadow-sm border-border/50 ml-0 overflow-hidden">
        <CardHeader className="border-b border-border/50 px-6 py-4">
          <CardTitle className="text-xl flex items-center justify-center gap-2">
            <Bot className="w-6 h-6 text-primary" />
            AI Assistant
          </CardTitle>
        </CardHeader>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
              )}
              <div className={`flex flex-col gap-2 max-w-[80%] ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-3.5 rounded-2xl ${m.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-tr-sm shadow-md'
                  : 'bg-secondary text-secondary-foreground rounded-tl-sm border border-border/50 shadow-sm'
                  }`}>
                  {m.role === 'assistant' ? (
                    <div className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-headings:my-2 prose-strong:text-inherit">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>

              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-foreground flex items-center justify-center shrink-0 mt-1">
                  <User className="w-5 h-5 text-background" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-secondary px-5 py-3.5 rounded-2xl rounded-tl-sm flex items-center gap-2 w-20">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce delay-75"></span>
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce delay-150"></span>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border/50 bg-background/50 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about your data..."
              className="h-14 pr-14 pl-6 rounded-full border-border bg-secondary/50 focus-visible:ring-primary shadow-sm text-base"
              disabled={loading}
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-2 h-10 w-10 rounded-full"
              disabled={loading || !query.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <div className="text-center mt-3">
            <p className="text-[11px] text-muted-foreground">AI can make mistakes. Consider verifying important information.</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="p-4">Loading chat...</div>}>
      <ChatContent />
    </Suspense>
  )
}
