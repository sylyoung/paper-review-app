import { useState, useEffect } from 'react'
import { createReviewer } from '../api/reviewers'
import type { Reviewer } from '../types'

const KEY = 'reviewer'

export function useReviewer() {
  const [reviewer, setReviewer] = useState<Reviewer | null>(() => {
    const stored = localStorage.getItem(KEY)
    return stored ? JSON.parse(stored) : null
  })

  const login = async (name: string) => {
    const r = await createReviewer(name)
    localStorage.setItem(KEY, JSON.stringify(r))
    setReviewer(r)
    return r
  }

  const logout = () => {
    localStorage.removeItem(KEY)
    setReviewer(null)
  }

  return { reviewer, login, logout }
}
