import { useState, useEffect } from 'react'
import { createReviewer } from '../api/reviewers'
import type { Reviewer } from '../types'

const KEY = 'reviewer'

function generateAnonName() {
  const n = Math.floor(1000 + Math.random() * 9000)
  return `#${n}`
}

export function useReviewer() {
  const [reviewer, setReviewer] = useState<Reviewer | null>(() => {
    const stored = localStorage.getItem(KEY)
    return stored ? JSON.parse(stored) : null
  })

  useEffect(() => {
    if (!reviewer) {
      const name = generateAnonName()
      createReviewer(name).then(r => {
        localStorage.setItem(KEY, JSON.stringify(r))
        setReviewer(r)
      })
    }
  }, [])

  const logout = () => {
    localStorage.removeItem(KEY)
    setReviewer(null)
  }

  return { reviewer, logout }
}
