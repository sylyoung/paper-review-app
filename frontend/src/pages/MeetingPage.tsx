import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getPaper } from '../api/papers'
import { getReviews, getNotes } from '../api/reviews'
import type { Paper, Review, DiscussionNote } from '../types'
import ReviewGrid from '../components/meeting/ReviewGrid'
import DiscussionNotes from '../components/meeting/DiscussionNotes'
import AggregateScore from '../components/common/AggregateScore'
import { useSSE } from '../hooks/useSSE'
import { useReviewer } from '../hooks/useReviewer'

export default function MeetingPage() {
  const { id } = useParams<{ id: string }>()
  const paperId = Number(id)
  const { reviewer } = useReviewer()
  const [paper, setPaper] = useState<Paper | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [notes, setNotes] = useState<DiscussionNote[]>([])

  const refresh = useCallback(async () => {
    const [p, r, n] = await Promise.all([getPaper(paperId), getReviews(paperId), getNotes(paperId)])
    setPaper(p)
    setReviews(r)
    setNotes(n)
  }, [paperId])

  useEffect(() => { refresh() }, [refresh])

  useSSE(`/api/papers/${paperId}/stream`, (e) => {
    try {
      const data = JSON.parse(e.data)
      if (data.type === 'review_submitted' || data.type === 'note_added') {
        refresh()
      }
    } catch { /* ignore */ }
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link to={`/papers/${paperId}`} className="text-blue-600 hover:underline text-sm">← Back to Paper</Link>
          <span className="text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">Live</span>
        </div>
        {paper && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{paper.title}</h1>
            <AggregateScore aggregate={paper.aggregate} />
          </div>
        )}
        <ReviewGrid reviews={reviews} />
        <DiscussionNotes
          paperId={paperId}
          notes={notes}
          reviewer={reviewer}
          onAdded={note => setNotes(prev => [...prev, note])}
        />
      </div>
    </div>
  )
}
