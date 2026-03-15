export interface Reviewer {
  id: number
  name: string
  created_at: string
}

export interface AggregateStats {
  avg_rating: number | null
  avg_correctness: number | null
  review_count: number
  recommendation_distribution: Record<string, number>
}

export interface Paper {
  id: number
  title: string
  authors: string[]
  abstract: string
  pdf_url: string
  pdf_path: string
  created_at: string
  updated_at: string
  aggregate: AggregateStats
}

export interface Review {
  id: number
  paper_id: number
  reviewer_id: number
  reviewer_name?: string
  summary_of_paper: string
  main_review: string
  summary_of_review: string
  correctness: number
  technical_novelty_and_significance: number
  empirical_novelty_and_significance: number
  flag_for_ethics_review: number
  recommendation: string
  rating: number
  confidence: number
  is_draft: number
  created_at: string
  updated_at: string
}

export interface DiscussionNote {
  id: number
  paper_id: number
  reviewer_id: number | null
  reviewer_name?: string
  content: string
  created_at: string
}

export const RECOMMENDATIONS = [
  'strong reject',
  'reject, not good enough',
  'marginally below the acceptance threshold',
  'marginally above the acceptance threshold',
  'accept, good paper',
  'strong accept, should be highlighted at the conference',
] as const
