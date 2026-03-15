import { Link } from 'react-router-dom'
import type { Paper } from '../../types'
import AggregateScore from '../common/AggregateScore'

interface Props {
  paper: Paper
  onDelete?: (id: number) => void
}

export default function PaperCard({ paper, onDelete }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <Link to={`/papers/${paper.id}`} className="font-bold text-blue-700 hover:underline text-lg leading-tight">
          {paper.title}
        </Link>
        {onDelete && (
          <button
            onClick={() => onDelete(paper.id)}
            className="text-red-400 hover:text-red-600 text-sm shrink-0"
          >
            ✕
          </button>
        )}
      </div>
      {paper.authors.length > 0 && (
        <div className="text-sm text-gray-500">{paper.authors.join(', ')}</div>
      )}
      {paper.abstract && (
        <p className="text-sm text-gray-600 line-clamp-3">{paper.abstract}</p>
      )}
      <AggregateScore aggregate={paper.aggregate} />
      <div className="flex gap-3 text-sm">
        <Link to={`/papers/${paper.id}/review`} className="text-blue-600 hover:underline">Write Review</Link>
        <Link to={`/papers/${paper.id}/meeting`} className="text-green-600 hover:underline">Meeting View</Link>
      </div>
    </div>
  )
}
