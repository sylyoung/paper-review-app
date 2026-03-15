import type { Review } from '../../types'
import { RECOMMENDATIONS } from '../../types'

interface Props {
  review: Review
  highlightDivergence?: boolean
}

const recColor: Record<string, string> = {
  'strong reject': 'bg-red-100 text-red-800',
  'reject, not good enough': 'bg-orange-100 text-orange-800',
  'marginally below the acceptance threshold': 'bg-yellow-100 text-yellow-800',
  'marginally above the acceptance threshold': 'bg-lime-100 text-lime-800',
  'accept, good paper': 'bg-green-100 text-green-800',
  'strong accept, should be highlighted at the conference': 'bg-emerald-100 text-emerald-800',
}

export default function ReviewCard({ review, highlightDivergence }: Props) {
  return (
    <div className={`rounded-xl border p-5 shadow-sm flex flex-col gap-3 ${highlightDivergence ? 'border-amber-400 bg-amber-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="font-bold text-gray-800">{review.reviewer_name}</div>
        <div className="flex gap-2 items-center flex-wrap">
          <span className="text-2xl font-bold text-blue-700">{review.rating}</span>
          {review.recommendation && (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${recColor[review.recommendation] || 'bg-gray-100 text-gray-700'}`}>
              {review.recommendation}
            </span>
          )}
          {review.flag_for_ethics_review ? (
            <span className="text-xs px-2 py-1 rounded-full bg-red-200 text-red-800 font-medium">Ethics Flag</span>
          ) : null}
        </div>
      </div>
      <div className="flex gap-4 text-sm text-gray-500 flex-wrap">
        <span>Correctness: <strong>{review.correctness || '—'}</strong></span>
        <span>Tech Novelty: <strong>{review.technical_novelty_and_significance || '—'}</strong></span>
        <span>Emp Novelty: <strong>{review.empirical_novelty_and_significance === -999 ? 'N/A' : review.empirical_novelty_and_significance || '—'}</strong></span>
        <span>Confidence: <strong>{review.confidence || '—'}</strong></span>
      </div>
      {review.summary_of_paper && (
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase mb-1">Summary</div>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{review.summary_of_paper}</p>
        </div>
      )}
      {review.main_review && (
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase mb-1">Main Review</div>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{review.main_review}</p>
        </div>
      )}
      {review.summary_of_review && (
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase mb-1">Summary of Review</div>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{review.summary_of_review}</p>
        </div>
      )}
    </div>
  )
}
