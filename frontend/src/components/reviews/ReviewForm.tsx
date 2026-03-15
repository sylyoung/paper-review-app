import { useState, useCallback, useEffect } from 'react'
import RatingInput from '../common/RatingInput'
import { upsertReview, submitReview } from '../../api/reviews'
import type { Review } from '../../types'
import { RECOMMENDATIONS } from '../../types'

interface Props {
  paperId: number
  reviewerId: number
  initial?: Partial<Review>
  onSubmitted?: () => void
}

export default function ReviewForm({ paperId, reviewerId, initial, onSubmitted }: Props) {
  const [form, setForm] = useState<Partial<Review>>({
    summary_of_paper: '',
    main_review: '',
    summary_of_review: '',
    correctness: 0,
    technical_novelty_and_significance: 0,
    empirical_novelty_and_significance: 0,
    flag_for_ethics_review: 0,
    recommendation: '',
    rating: 5,
    confidence: 0,
    ...initial,
  })
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)

  useEffect(() => {
    if (initial) setForm(prev => ({ ...prev, ...initial }))
  }, [initial?.id])

  const save = useCallback(async (data: Partial<Review>) => {
    setSaving(true)
    try {
      await upsertReview(paperId, { ...data, reviewer_id: reviewerId, is_draft: 1 })
      setSavedAt(new Date().toLocaleTimeString())
    } finally {
      setSaving(false)
    }
  }, [paperId, reviewerId])

  const handleBlur = () => save(form)

  const set = (key: keyof Review, value: unknown) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await upsertReview(paperId, { ...form, reviewer_id: reviewerId, is_draft: 1 })
      await submitReview(paperId, reviewerId)
      onSubmitted?.()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* 1. Summary of paper */}
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-gray-700">1. Summary of Paper</label>
        <textarea
          className="border rounded-lg px-3 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={form.summary_of_paper || ''}
          onChange={e => set('summary_of_paper', e.target.value)}
          onBlur={handleBlur}
          placeholder="Briefly summarize the paper..."
        />
      </div>

      {/* 2. Main Review */}
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-gray-700">2. Main Review</label>
        <textarea
          className="border rounded-lg px-3 py-2 min-h-[160px] focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={form.main_review || ''}
          onChange={e => set('main_review', e.target.value)}
          onBlur={handleBlur}
          placeholder="Detailed strengths, weaknesses, questions..."
        />
      </div>

      {/* 3. Summary of Review */}
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-gray-700">3. Summary of Review</label>
        <textarea
          className="border rounded-lg px-3 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={form.summary_of_review || ''}
          onChange={e => set('summary_of_review', e.target.value)}
          onBlur={handleBlur}
          placeholder="One-paragraph summary of your assessment..."
        />
      </div>

      {/* 4. Correctness */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">4. Correctness (1–4)</label>
        <RatingInput
          value={form.correctness || 0}
          onChange={v => { set('correctness', v); }}
          max={4}
          labels={{ 1: 'Major errors', 2: 'Some errors', 3: 'Minor errors', 4: 'Correct' }}
        />
      </div>

      {/* 5. Technical Novelty */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">5. Technical Novelty & Significance (1–4)</label>
        <RatingInput
          value={form.technical_novelty_and_significance || 0}
          onChange={v => set('technical_novelty_and_significance', v)}
          max={4}
          labels={{ 1: 'Not novel', 2: 'Somewhat novel', 3: 'Novel', 4: 'Very novel' }}
        />
      </div>

      {/* 6. Empirical Novelty */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">6. Empirical Novelty & Significance (1–4 or N/A)</label>
        <RatingInput
          value={form.empirical_novelty_and_significance || 0}
          onChange={v => set('empirical_novelty_and_significance', v)}
          max={4}
          allowNA
        />
      </div>

      {/* 7. Ethics */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="ethics"
          checked={!!form.flag_for_ethics_review}
          onChange={e => set('flag_for_ethics_review', e.target.checked ? 1 : 0)}
          className="w-4 h-4"
        />
        <label
          htmlFor="ethics"
          className={`font-semibold ${form.flag_for_ethics_review ? 'text-red-600' : 'text-gray-700'}`}
        >
          7. Flag for Ethics Review
        </label>
      </div>

      {/* 8. Recommendation */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">8. Recommendation</label>
        <select
          className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={form.recommendation || ''}
          onChange={e => set('recommendation', e.target.value)}
          onBlur={handleBlur}
        >
          <option value="">— select —</option>
          {RECOMMENDATIONS.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* 9. Rating */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">
          9. Rating: <span className="text-blue-700">{form.rating}</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={form.rating || 5}
            onChange={e => set('rating', parseFloat(e.target.value))}
            onMouseUp={handleBlur}
            onTouchEnd={handleBlur}
            className="flex-1"
          />
          <input
            type="number"
            min={1}
            max={10}
            step={0.5}
            value={form.rating || 5}
            onChange={e => set('rating', parseFloat(e.target.value))}
            onBlur={handleBlur}
            className="w-16 border rounded-lg px-2 py-1 text-center"
          />
        </div>
      </div>

      {/* 10. Confidence */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">10. Confidence (1–5)</label>
        <RatingInput
          value={form.confidence || 0}
          onChange={v => set('confidence', v)}
          max={5}
          labels={{
            1: 'Not confident',
            2: 'Somewhat confident',
            3: 'Confident',
            4: 'Very confident',
            5: 'Expert',
          }}
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="bg-green-600 text-white rounded-lg px-6 py-2 font-semibold hover:bg-green-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
        <button
          type="button"
          onClick={() => save(form)}
          disabled={saving}
          className="bg-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm hover:bg-gray-300 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Draft'}
        </button>
        {savedAt && <span className="text-xs text-gray-400">Saved at {savedAt}</span>}
      </div>
    </form>
  )
}
