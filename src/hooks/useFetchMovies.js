import { useEffect, useRef } from 'react'

export default function useEffectOnce(effect) {
  const called = useRef(false)
  useEffect(() => {
    if (!called.current) {
      called.current = true
      effect()
    }
    // no deps, run only once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
