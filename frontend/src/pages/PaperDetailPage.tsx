import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getPaper } from '../api/papers'
import { getReviews } from '../api/reviews'
import type { Paper, Review } from '../types'
import AggregateScore from '../components/common/AggregateScore'
import ReviewCard from '../components/reviews/ReviewCard'

export default function PaperDetailPage() {
  const { id } = useParams<{ id: string }>()
  const paperId = Number(id)
  const [paper, setPaper] = useState<Paper | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getPaper(paperId), getReviews(paperId)])
      .then(([p, r]) => { setPaper(p); setReviews(r) })
      .finally(() => setLoading(false))
  }, [paperId])

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>
  if (!paper) return <div className="p-8 text-red-500">Paper not found.</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6">
        <Link to="/" className="text-blue-600 hover:underline text-sm">← Back</Link>
        <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col gap-4">
          <h1 className="text-2xl font-bold text-gray-900">{paper.title}</h1>
          {paper.authors.length > 0 && (
            <p className="text-gray-500">{paper.authors.join(', ')}</p>
          )}
          {paper.abstract && (
            <p className="text-gray-600">{paper.abstract}</p>
          )}
          {paper.pdf_url && (
            <a href={paper.pdf_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm">View PDF</a>
          )}
          <AggregateScore aggregate={paper.aggregate} />
          <div className="flex gap-4">
            <Link to={`/papers/${paper.id}/review`} className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-semibold hover:bg-blue-700">
              Write / Edit Review
            </Link>
            <Link to={`/papers/${paper.id}/meeting`} className="bg-green-600 text-white rounded-lg px-4 py-2 text-sm font-semibold hover:bg-green-700">
              Meeting View
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold text-gray-800">Submitted Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-gray-400">No submitted reviews yet.</p>
          ) : (
            reviews.map(r => <ReviewCard key={r.id} review={r} />)
          )}
        </div>
      </div>
    </div>
  )
}
