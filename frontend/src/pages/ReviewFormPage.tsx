import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getPaper } from '../api/papers'
import { getMyReview } from '../api/reviews'
import type { Paper, Review } from '../types'
import ReviewForm from '../components/reviews/ReviewForm'
import IdentityPicker from '../components/common/IdentityPicker'
import { useReviewer } from '../hooks/useReviewer'

export default function ReviewFormPage() {
  const { id } = useParams<{ id: string }>()
  const paperId = Number(id)
  const navigate = useNavigate()
  const { reviewer, login } = useReviewer()
  const [paper, setPaper] = useState<Paper | null>(null)
  const [existingReview, setExistingReview] = useState<Review | undefined>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPaper(paperId).then(setPaper)
  }, [paperId])

  useEffect(() => {
    if (!reviewer) return
    setLoading(true)
    getMyReview(paperId, reviewer.id)
      .then(r => setExistingReview(r))
      .catch(() => setExistingReview(undefined))
      .finally(() => setLoading(false))
  }, [paperId, reviewer?.id])

  if (!reviewer) return <IdentityPicker onConfirm={login} />

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
        <Link to={`/papers/${paperId}`} className="text-blue-600 hover:underline text-sm">← Back to Paper</Link>
        {paper && (
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <h1 className="text-xl font-bold text-gray-900">{paper.title}</h1>
            {paper.authors.length > 0 && <p className="text-sm text-gray-500">{paper.authors.join(', ')}</p>}
          </div>
        )}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-6">
            {existingReview ? (existingReview.is_draft ? 'Edit Draft Review' : 'View Submitted Review') : 'Write Review'}
          </h2>
          {!loading && (
            <ReviewForm
              paperId={paperId}
              reviewerId={reviewer.id}
              initial={existingReview}
              onSubmitted={() => navigate(`/papers/${paperId}`)}
            />
          )}
        </div>
      </div>
    </div>
  )
}
