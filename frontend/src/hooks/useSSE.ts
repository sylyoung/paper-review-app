import { useEffect, useRef, useCallback } from 'react'

export function useSSE(url: string, onEvent: (event: MessageEvent) => void) {
  const esRef = useRef<EventSource | null>(null)
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const connect = useCallback(() => {
    if (esRef.current) esRef.current.close()
    const es = new EventSource(url)
    esRef.current = es
    es.onmessage = (e) => onEventRef.current(e)
    es.onerror = () => {
      es.close()
      setTimeout(connect, 3000)
    }
  }, [url])

  useEffect(() => {
    connect()
    return () => { esRef.current?.close() }
  }, [connect])
}
