import { useState, useEffect } from 'react'
import { getPapers, deletePaper } from '../api/papers'
import type { Paper } from '../types'
import PaperCard from '../components/papers/PaperCard'
import PaperForm from '../components/papers/PaperForm'
import IdentityPicker from '../components/common/IdentityPicker'
import { useReviewer } from '../hooks/useReviewer'

export default function HomePage() {
  const { reviewer, login } = useReviewer()
  const [papers, setPapers] = useState<Paper[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddPaper, setShowAddPaper] = useState(false)

  useEffect(() => {
    getPapers().then(setPapers).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this paper?')) return
    await deletePaper(id)
    setPapers(prev => prev.filter(p => p.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {!reviewer && <IdentityPicker onConfirm={login} />}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Paper Review</h1>
            {reviewer && <p className="text-sm text-gray-500 mt-1">Reviewing as <strong>{reviewer.name}</strong></p>}
          </div>
          <button
            onClick={() => setShowAddPaper(true)}
            className="bg-blue-600 text-white rounded-lg px-4 py-2 font-semibold hover:bg-blue-700"
          >
            + Add Paper
          </button>
        </div>
        {loading ? (
          <p className="text-gray-400">Loading papers...</p>
        ) : papers.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-xl mb-2">No papers yet</p>
            <p>Add your first paper to get started.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {papers.map(paper => (
              <PaperCard key={paper.id} paper={paper} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
      {showAddPaper && (
        <PaperForm
          onCreated={paper => { setPapers(prev => [paper, ...prev]); setShowAddPaper(false) }}
          onCancel={() => setShowAddPaper(false)}
        />
      )}
    </div>
  )
}
