import client from './client'
import type { Reviewer } from '../types'

export const getReviewers = () => client.get<Reviewer[]>('/reviewers').then(r => r.data)
export const createReviewer = (name: string) =>
  client.post<Reviewer>('/reviewers', { name }).then(r => r.data)
