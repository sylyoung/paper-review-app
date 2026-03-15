import client from './client'
import type { Review, DiscussionNote } from '../types'

export const getReviews = (paperId: number) =>
  client.get<Review[]>(`/papers/${paperId}/reviews`).then(r => r.data)

export const getMyReview = (paperId: number, reviewerId: number) =>
  client.get<Review>(`/papers/${paperId}/reviews/my?reviewer_id=${reviewerId}`).then(r => r.data)

export const upsertReview = (paperId: number, data: Partial<Review> & { reviewer_id: number }) =>
  client.put<Review>(`/papers/${paperId}/reviews`, data).then(r => r.data)

export const submitReview = (paperId: number, reviewerId: number) =>
  client.post<Review>(`/papers/${paperId}/reviews/submit`, { reviewer_id: reviewerId }).then(r => r.data)

export const getNotes = (paperId: number) =>
  client.get<DiscussionNote[]>(`/papers/${paperId}/notes`).then(r => r.data)

export const addNote = (paperId: number, data: { reviewer_id?: number; content: string }) =>
  client.post<DiscussionNote>(`/papers/${paperId}/notes`, data).then(r => r.data)
