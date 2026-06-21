import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ArrowRight, Database, Bot, MessageSquareText, ShieldCheck } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 h-20 flex items-center justify-between border-b border-border/40 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Bot className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">Custom AI Chatbot</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
            Login
          </Link>
          <Link href="/register" className={cn(buttonVariants(), "rounded-full px-6")}>
            Get Started
          </Link>
        </nav>
      </header>

      <div className="w-full flex justify-center pt-8">
        <div className="inline-flex items-center rounded-full border px-8 py-1.5 text-sm font-medium bg-secondary text-secondary-foreground shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
          Introducing RAG-based Custom Knowledge
        </div>
      </div>

      <main className="flex-1 flex flex-col">
        <section className="w-full min-h-[calc(100vh-5rem-4rem)] pt-32 pb-24 flex-1 flex flex-col items-center justify-start text-center px-4">
          <div className="max-w-4xl flex flex-col items-center">

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
              Chat with your <span className="text-primary">Data</span> securely.
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
              Upload your documents and spreadsheets. Get instant, personalized, and accurate answers powered by advanced Retrieval-Augmented Generation.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "rounded-full h-14 px-8 text-lg w-full sm:w-auto shadow-lg shadow-primary/20")}>
                Start Chatting Now <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link href="/login" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "rounded-full h-14 px-8 text-lg w-full sm:w-auto")}>
                Sign In
              </Link>
            </div>
          </div>
        </section>

        <section className="w-full py-24 bg-secondary/50 border-t border-border">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-2xl bg-background shadow-sm border border-border/50">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <Database className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold">Vector Data Repositories</h3>
                <p className="text-muted-foreground">Seamlessly chunk and index your files into secure local SQLite vector databases for instantaneous retrieval.</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-2xl bg-background shadow-sm border border-border/50">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <MessageSquareText className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold">Conversational Intelligence</h3>
                <p className="text-muted-foreground">Experience real-time streaming AI text generation with source attribution citations for complete transparency.</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-2xl bg-background shadow-sm border border-border/50">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold">100% Local & Secure</h3>
                <p className="text-muted-foreground">No external services needed. Everything from user authentication to data storage runs securely on your local machine.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="h-20 border-t border-border flex items-center justify-center">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Custom AI Chatbot. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
