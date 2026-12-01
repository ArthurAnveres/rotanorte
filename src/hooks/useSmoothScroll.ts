import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let instance: Lenis | null = null

export const getLenis = () => instance

/** Trava o scroll da página (Lenis + body) enquanto um overlay estiver aberto. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    instance?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      instance?.start()
      document.documentElement.style.overflow = ''
    }
  }, [locked])
}

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.4,
    })
    instance = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const ticker = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(ticker)
      lenis.destroy()
      instance = null
    }
  }, [])
}
