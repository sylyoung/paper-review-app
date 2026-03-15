import { useState } from 'react'
import type { DiscussionNote, Reviewer } from '../../types'
import { addNote } from '../../api/reviews'

interface Props {
  paperId: number
  notes: DiscussionNote[]
  reviewer: Reviewer | null
  onAdded: (note: DiscussionNote) => void
}

export default function DiscussionNotes({ paperId, notes, reviewer, onAdded }: Props) {
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setPosting(true)
    try {
      const note = await addNote(paperId, { reviewer_id: reviewer?.id, content: content.trim() })
      onAdded(note)
      setContent('')
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold text-gray-800">Discussion Notes</h2>
      <div className="flex flex-col gap-3 max-h-96 overflow-y-auto">
        {notes.length === 0 && (
          <p className="text-sm text-gray-400">No notes yet. Start the discussion!</p>
        )}
        {notes.map(note => (
          <div key={note.id} className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-sm text-gray-700">{note.reviewer_name || 'Anonymous'}</span>
              <span className="text-xs text-gray-400">{new Date(note.created_at).toLocaleTimeString()}</span>
            </div>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.content}</p>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Add a discussion note..."
          className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          type="submit"
          disabled={posting || !content.trim()}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {posting ? '...' : 'Post'}
        </button>
      </form>
    </div>
  )
}
