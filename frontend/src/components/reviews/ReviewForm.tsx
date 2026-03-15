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
        <label className="font-semibold text-gray-700">4. Correctness</label>
        <RatingInput
          value={form.correctness || 0}
          onChange={v => { set('correctness', v); }}
          max={4}
          labels={{
            1: 'The main claims of the paper are incorrect or not at all supported by theory or empirical results.',
            2: "Several of the paper's claims are incorrect or not well-supported.",
            3: "Some of the paper's claims have minor issues. A few statements are not well-supported, or require small changes to be made correct.",
            4: 'All of the claims and statements are well-supported and correct.',
          }}
        />
      </div>

      {/* 5. Technical Novelty */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">5. Technical Novelty & Significance</label>
        <RatingInput
          value={form.technical_novelty_and_significance || 0}
          onChange={v => set('technical_novelty_and_significance', v)}
          max={4}
          labels={{
            1: 'The contributions are neither significant nor novel.',
            2: 'The contributions are only marginally significant or novel.',
            3: 'The contributions are significant and somewhat new. Aspects of the contributions exist in prior work.',
            4: 'The contributions are significant and do not exist in prior works.',
          }}
        />
      </div>

      {/* 6. Empirical Novelty */}
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-gray-700">6. Empirical Novelty & Significance</label>
        <RatingInput
          value={form.empirical_novelty_and_significance || 0}
          onChange={v => set('empirical_novelty_and_significance', v)}
          max={4}
          allowNA
          labels={{
            1: 'The contributions are neither significant nor novel.',
            2: 'The contributions are only marginally significant or novel.',
            3: 'The contributions are significant and somewhat new. Aspects of the contributions exist in prior work.',
            4: 'The contributions are significant and do not exist in prior works.',
          }}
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
        <label className="font-semibold text-gray-700">10. Confidence</label>
        <RatingInput
          value={form.confidence || 0}
          onChange={v => set('confidence', v)}
          max={5}
          labels={{
            1: 'You are unable to assess this paper and have alerted the ACs to seek an opinion from different reviewers.',
            2: 'You are willing to defend your assessment, but it is quite likely that you did not understand the central parts of the submission or that you are unfamiliar with some pieces of related work. Math/other details were not carefully checked.',
            3: 'You are fairly confident in your assessment. It is possible that you did not understand some parts of the submission or that you are unfamiliar with some pieces of related work. Math/other details were not carefully checked.',
            4: 'You are confident in your assessment, but not absolutely certain. It is unlikely, but not impossible, that you did not understand some parts of the submission or that you are unfamiliar with some pieces of related work.',
            5: 'You are absolutely certain about your assessment. You are very familiar with the related work and checked the math/other details carefully.',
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
