import { useState } from 'react'

// A stretch value that the drawings read every frame without re-rendering React.
export function useLoad(initial) {
  const [load] = useState(() => {
    const listeners = new Set()
    let value = initial
    return {
      get: () => value,
      set: (v) => { value = v; listeners.forEach((f) => f()) },
      subscribe: (f) => { listeners.add(f); return () => listeners.delete(f) },
    }
  })
  return load
}
