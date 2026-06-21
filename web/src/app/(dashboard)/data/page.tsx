"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Trash2, FileText, Loader2, Database } from "lucide-react"
import { getDocuments, deleteDocument } from "../../actions/documents"

type Document = {
  id: string
  name: string
  size: number
  createdAt: Date
}

export default function DataSourcesPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    setLoading(true)
    try {
      const docs = await getDocuments()
      setDocuments(docs)
    } catch (error) {
      console.error("Failed to fetch documents", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: string, filename: string) {
    setDeletingId(id)
    try {
      await deleteDocument(id, filename)
      setDocuments(docs => docs.filter(d => d.id !== id))
    } catch (error) {
      console.error("Failed to delete document", error)
      alert("Failed to delete document. Please try again.")
    } finally {
      setDeletingId(null)
    }
  }

  function formatBytes(bytes: number) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="flex flex-col h-full p-4 md:p-6 max-w-6xl mx-auto w-full">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Database className="text-primary w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Data Sources</h1>
          <p className="text-sm text-muted-foreground">Manage the files and documents that the AI uses to answer your questions.</p>
        </div>
      </div>

      <Card className="flex-1 shadow-sm border-border/50 flex flex-col overflow-hidden">

        <CardContent className="flex-1 p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-secondary/50 sticky top-0">
              <TableRow>
                <TableHead className="w-[40%] border-r border-border">Filename</TableHead>
                <TableHead className="border-r border-border">Size</TableHead>
                <TableHead className="border-r border-border">Uploaded At</TableHead>
                <TableHead className="text-left">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading documents...
                  </TableCell>
                </TableRow>
              ) : documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No documents found. Upload files in the Chat interface to see them here.
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc) => (
                  <TableRow key={doc.id} className="border-b border-border/50">
                    <TableCell className="font-medium border-r border-border">
                      {doc.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground border-r border-border">
                      {formatBytes(doc.size)}
                    </TableCell>
                    <TableCell className="text-muted-foreground border-r border-border">
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-left">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(doc.id, doc.name)}
                        disabled={deletingId === doc.id}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {deletingId === doc.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
