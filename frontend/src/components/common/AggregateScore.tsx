import type { AggregateStats } from '../../types'
import { RECOMMENDATIONS } from '../../types'

interface Props {
  aggregate: AggregateStats
}

export default function AggregateScore({ aggregate }: Props) {
  const { avg_rating, review_count, recommendation_distribution } = aggregate
  if (review_count === 0) {
    return <span className="text-sm text-gray-400">No submitted reviews yet</span>
  }
  return (
    <div className="flex flex-wrap gap-4 items-start">
      <div className="text-center">
        <div className="text-3xl font-bold text-blue-700">{avg_rating?.toFixed(1) ?? '—'}</div>
        <div className="text-xs text-gray-500">Avg Rating</div>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold text-gray-700">{review_count}</div>
        <div className="text-xs text-gray-500">Reviews</div>
      </div>
      <div className="flex flex-col gap-1 text-xs">
        {RECOMMENDATIONS.map(rec => {
          const count = recommendation_distribution[rec] || 0
          if (count === 0) return null
          return (
            <div key={rec} className="flex items-center gap-2">
              <span className="w-4 text-right font-bold">{count}</span>
              <span className="text-gray-600 truncate max-w-[200px]" title={rec}>{rec}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
