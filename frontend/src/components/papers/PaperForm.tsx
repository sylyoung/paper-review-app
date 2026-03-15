import { useState } from 'react'
import { createPaper } from '../../api/papers'
import type { Paper } from '../../types'

interface Props {
  onCreated: (paper: Paper) => void
  onCancel: () => void
}

export default function PaperForm({ onCreated, onCancel }: Props) {
  const [title, setTitle] = useState('')
  const [authors, setAuthors] = useState('')
  const [abstract, setAbstract] = useState('')
  const [pdfUrl, setPdfUrl] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      const paper = await createPaper({
        title: title.trim(),
        authors: authors ? authors.split(',').map(a => a.trim()).filter(Boolean) : [],
        abstract: abstract.trim(),
        pdf_url: pdfUrl.trim(),
      })
      onCreated(paper)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg flex flex-col gap-4"
      >
        <h2 className="text-xl font-bold text-gray-800">Add Paper</h2>
        <input
          type="text"
          placeholder="Title *"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          autoFocus
        />
        <input
          type="text"
          placeholder="Authors (comma-separated)"
          value={authors}
          onChange={e => setAuthors(e.target.value)}
          className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <textarea
          placeholder="Abstract"
          value={abstract}
          onChange={e => setAbstract(e.target.value)}
          className="border rounded-lg px-4 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="url"
          placeholder="PDF URL (optional)"
          value={pdfUrl}
          onChange={e => setPdfUrl(e.target.value)}
          className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading || !title.trim()}
            className="flex-1 bg-blue-600 text-white rounded-lg px-4 py-2 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Paper'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-100 text-gray-700 rounded-lg px-4 py-2 hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
