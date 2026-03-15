import type { Review } from '../../types'
import ReviewCard from '../reviews/ReviewCard'

interface Props {
  reviews: Review[]
}

function getAvgRating(reviews: Review[]) {
  const valid = reviews.filter(r => r.rating > 0)
  if (!valid.length) return null
  return valid.reduce((s, r) => s + r.rating, 0) / valid.length
}

export default function ReviewGrid({ reviews }: Props) {
  const avg = getAvgRating(reviews)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-gray-800">Reviews ({reviews.length})</h2>
        {avg != null && (
          <span className="text-sm text-gray-500">Avg rating: <strong className="text-blue-700">{avg.toFixed(1)}</strong></span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {reviews.map(review => {
          const divergent = avg != null && Math.abs(review.rating - avg) > 2
          return (
            <ReviewCard key={review.id} review={review} highlightDivergence={divergent} />
          )
        })}
      </div>
    </div>
  )
}
