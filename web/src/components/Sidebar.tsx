"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { MessageSquare, Clock, LogOut, Bot, Database, ChevronLeft, ChevronRight, Hash } from "lucide-react"
import { signOut } from "next-auth/react"
import { getConversations } from "../app/actions/conversations"

export function Sidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(true)
  const [conversations, setConversations] = useState<{ id: string, title: string }[]>([])

  useEffect(() => {
    getConversations().then(data => setConversations(data)).catch(console.error)
  }, [pathname, searchParams])

  const navItems = [
    { name: "New Chat", href: "/chat", icon: MessageSquare },
    { name: "History", href: "/history", icon: Clock },
    { name: "Data Sources", href: "/data", icon: Database },
  ]

  return (
    <div className={`flex h-screen flex-col bg-card border-r border-border p-4 transition-all duration-300 ${isOpen ? "w-64" : "w-20 items-center"}`}>
      <div className={`mb-8 flex ${isOpen ? "justify-between" : "justify-center"} items-center w-full`}>
        <div className={`flex items-center gap-2 ${!isOpen && "hidden"}`}>
          <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-primary flex items-center justify-center">
            <Bot className="text-primary-foreground w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-primary truncate">Chatbot</h1>
        </div>
        {!isOpen && (
          <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-primary flex items-center justify-center mb-2">
            <Bot className="text-primary-foreground w-5 h-5" />
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-0.5 rounded-md hover:bg-secondary text-muted-foreground translate-x-1 "
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                } ${!isOpen && "justify-center px-0"}`}
              title={!isOpen ? item.name : undefined}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {isOpen && <span className="truncate">{item.name}</span>}
            </Link>
          )
        })}

        {isOpen && conversations.length > 0 && (
          <div className="pt-4 mt-4 border-t border-border/50">
            <h3 className="text-xs font-semibold text-muted-foreground mb-2 px-3 uppercase tracking-wider">Past Chats</h3>
            <div className="space-y-1">
              {conversations.slice(0, 5).map(conv => (
                <Link
                  key={conv.id}
                  href={`/chat?id=${conv.id}`}
                  className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <Hash className="h-3 w-3 flex-shrink-0 opacity-50" />
                  <span className="truncate text-xs">{conv.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="mt-auto border-t border-border pt-4">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive ${!isOpen && "justify-center px-0"}`}
          title={!isOpen ? "Logout" : undefined}
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </div>
  )
}
