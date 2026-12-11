import { useEffect, useRef, useState } from 'react'

/** true setelah elemen pertama kali masuk layar. Dipakai untuk animasi yang punya makna saat dilihat. */
export function useTerlihat<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [terlihat, setTerlihat] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || terlihat) return
    const obs = new IntersectionObserver(
      ([entri]) => {
        if (entri?.isIntersecting) {
          setTerlihat(true)
          obs.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [terlihat])

  return { ref, terlihat }
}
