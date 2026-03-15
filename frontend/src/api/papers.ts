import client from './client'
import type { Paper } from '../types'

export const getPapers = () => client.get<Paper[]>('/papers').then(r => r.data)
export const getPaper = (id: number) => client.get<Paper>(`/papers/${id}`).then(r => r.data)
export const createPaper = (data: { title: string; authors: string[]; abstract: string; pdf_url: string }) =>
  client.post<Paper>('/papers', data).then(r => r.data)
export const updatePaper = (id: number, data: Partial<{ title: string; authors: string[]; abstract: string; pdf_url: string }>) =>
  client.put<Paper>(`/papers/${id}`, data).then(r => r.data)
export const deletePaper = (id: number) => client.delete(`/papers/${id}`)
