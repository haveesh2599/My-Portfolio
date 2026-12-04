import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'

const INACTIVITY_MS = 1200

/**
 * Interactive Hero section featuring a synchronized liquid water-lens spotlight
 * that reveals outlined typography and a colour-graded portrait inside the cursor bubble.
 */
export default function Hero() {
  const heroRef = useRef(null)
  const nameWrapRef = useRef(null)
  const portraitRef = useRef(null)

  useEffect(() => {
    const heroEl = heroRef.current
    const nameEl = nameWrapRef.current
    const portraitEl = portraitRef.current
    if (!heroEl || !nameEl || !portraitEl) return

    const coarseQuery = window.matchMedia('(hover: none), (pointer: coarse)')
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let isCoarse = coarseQuery.matches
    let isReducedMotion = reducedQuery.matches

    const offsets = {
      nameX: 0,
      nameY: 0,
      portX: 0,
      portY: 0,
      radius: 138,
    }

    const state = {
      active: false,
      hasPos: false,
      rafId: 0,
      idleTimer: 0,
      targetX: 0,
      targetY: 0,
      curX: 0,
      curY: 0,
      curOpacity: 0,
    }

    const measureOffsets = () => {
      const heroRect = heroEl.getBoundingClientRect()
      const nameRect = nameEl.getBoundingClientRect()
      const portRect = portraitEl.getBoundingClientRect()

      offsets.nameX = nameRect.left - heroRect.left
      offsets.nameY = nameRect.top - heroRect.top
      offsets.portX = portRect.left - heroRect.left
      offsets.portY = portRect.top - heroRect.top
      offsets.radius = Math.min(144, Math.max(114, heroRect.width * 0.095))
    }

    const applyVars = (x, y, opacity) => {
      const clampedOpacity = Math.max(0, Math.min(1, opacity))
      const invOpacity = 1 - clampedOpacity
      const scale = isReducedMotion ? 1 : 0.78 + 0.22 * clampedOpacity
      const radius = clampedOpacity <= 0.001 ? 0 : offsets.radius * scale

      heroEl.style.setProperty('--spot-x', `${x.toFixed(2)}px`)
      heroEl.style.setProperty('--spot-y', `${y.toFixed(2)}px`)
      heroEl.style.setProperty('--name-mx', `${(x - offsets.nameX).toFixed(2)}px`)
      heroEl.style.setProperty('--name-my', `${(y - offsets.nameY).toFixed(2)}px`)
      heroEl.style.setProperty('--port-mx', `${(x - offsets.portX).toFixed(2)}px`)
      heroEl.style.setProperty('--port-my', `${(y - offsets.portY).toFixed(2)}px`)
      heroEl.style.setProperty('--lens-r', `${radius.toFixed(2)}px`)
      heroEl.style.setProperty('--lens-scale', scale.toFixed(4))
      heroEl.style.setProperty('--lens-opacity', clampedOpacity.toFixed(4))
      heroEl.style.setProperty('--inv-opacity', invOpacity.toFixed(4))
      heroEl.style.setProperty('--lens-size', `${(offsets.radius * 2).toFixed(0)}px`)
    }

    const resetLens = () => {
      window.clearTimeout(state.idleTimer)
      window.cancelAnimationFrame(state.rafId)
      state.rafId = 0
      state.active = false
      state.hasPos = false
      state.curOpacity = 0
      applyVars(-9999, -9999, 0)
    }

    const tick = () => {
      state.rafId = 0



      if (isReducedMotion) {
        state.curX = state.targetX
        state.curY = state.targetY
        state.curOpacity = state.active ? 1 : 0
        applyVars(state.curX, state.curY, state.curOpacity)
        if (!state.active) state.hasPos = false
        return
      }

      state.curX += (state.targetX - state.curX) * 0.28
      state.curY += (state.targetY - state.curY) * 0.28

      const targetOpacity = state.active ? 1 : 0
      const opacityRate = state.active ? 0.24 : 0.14
      state.curOpacity += (targetOpacity - state.curOpacity) * opacityRate

      if (!state.active && state.curOpacity < 0.005) {
        state.curOpacity = 0
        state.hasPos = false
        applyVars(state.curX, state.curY, 0)
        return
      }

      const settledPos =
        Math.abs(state.targetX - state.curX) < 0.15 &&
        Math.abs(state.targetY - state.curY) < 0.15
      const settledOpacity = Math.abs(targetOpacity - state.curOpacity) < 0.004

      if (settledPos && settledOpacity && state.active) {
        state.curX = state.targetX
        state.curY = state.targetY
        state.curOpacity = 1
        applyVars(state.curX, state.curY, 1)
        return
      }

      applyVars(state.curX, state.curY, state.curOpacity)
      state.rafId = window.requestAnimationFrame(tick)
    }

    const scheduleFrame = () => {
      if (!state.rafId) {
        state.rafId = window.requestAnimationFrame(tick)
      }
    }

    const scheduleIdleHide = () => {
      window.clearTimeout(state.idleTimer)
      state.idleTimer = window.setTimeout(() => {
        state.active = false
        scheduleFrame()
      }, INACTIVITY_MS)
    }

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'touch') return

      const heroRect = heroEl.getBoundingClientRect()
      const x = e.clientX - heroRect.left
      const y = e.clientY - heroRect.top

      if (!state.hasPos || state.curOpacity <= 0.01) {
        measureOffsets()
        state.curX = x
        state.curY = y
        state.hasPos = true
      }

      state.targetX = x
      state.targetY = y
      state.active = true

      scheduleIdleHide()
      scheduleFrame()
    }

    const onPointerLeave = () => {
      window.clearTimeout(state.idleTimer)
      if (!state.hasPos && state.curOpacity === 0) return
      state.active = false
      scheduleFrame()
    }

    const onCoarseChange = (e) => {
      isCoarse = e.matches
      resetLens()
    }

    const onReducedChange = (e) => {
      isReducedMotion = e.matches
      if (state.hasPos) scheduleFrame()
    }

    measureOffsets()
    applyVars(-9999, -9999, 0)

    const resizeObserver = new ResizeObserver(measureOffsets)
    resizeObserver.observe(heroEl)
    resizeObserver.observe(nameEl)
    resizeObserver.observe(portraitEl)

    if (document.fonts?.ready) {
      document.fonts.ready.then(measureOffsets).catch(() => { })
    }

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true })
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true })
    coarseQuery.addEventListener('change', onCoarseChange)
    reducedQuery.addEventListener('change', onReducedChange)

    return () => {
      window.clearTimeout(state.idleTimer)
      window.cancelAnimationFrame(state.rafId)
      resizeObserver.disconnect()
      heroEl.removeEventListener('pointermove', onPointerMove)
      heroEl.removeEventListener('pointerleave', onPointerLeave)
      coarseQuery.removeEventListener('change', onCoarseChange)
      reducedQuery.removeEventListener('change', onReducedChange)
    }
  }, [])

  return (
    <section className="hero" id="top" ref={heroRef}>
      <svg className="lens-filters" aria-hidden="true" width="0" height="0">
        <filter id="water-lens-content" x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.014 0.019"
            numOctaves="2"
            seed="11"
            result="ripple"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="ripple"
            scale="3.6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="water-lens-rim" x="-18%" y="-18%" width="136%" height="136%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.021 0.027"
            numOctaves="2"
            seed="5"
            result="rimRipple"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="rimRipple"
            scale="6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      <div className="hero-grid" />
      <div className="hero-topline">
        <span>AI & MACHINE LEARNING</span>
        <span>PORTFOLIO / 2026</span>
      </div>

      <div className="hero-content">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          BUILDING WITH CURIOSITY. LEARNING BY MAKING.
        </motion.p>

        <div className="hero-name-wrap" ref={nameWrapRef}>
          <h1 className="hero-name hero-name-base">
            HAVEESH<span className="outline-name">HAVEESH</span>
          </h1>
          <div className="hero-name-reveal" aria-hidden="true">
            <div className="hero-name hero-name-reveal-inner">
              HAVEESH<span className="outline-name">HAVEESH</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <p>
            Artificial Intelligence & Machine Learning
            <br />
            Undergraduate · Bengaluru, India
          </p>
          <a href="#about" className="scroll-cue">
            SCROLL TO EXPLORE <ArrowDown size={15} />
          </a>
          <p className="hero-index">01 / 08</p>
        </div>
      </div>

      <div className="hero-portrait" ref={portraitRef}>
        <div className="hero-portrait-layer hero-portrait-base">
          <img src="/images/hero-portrait1.png" alt="Haveesh — black and white portrait" />
        </div>
        <div className="hero-portrait-layer hero-portrait-color" aria-hidden="true">
          <img src="/images/hero-portrait1.png" alt="" />
        </div>
      </div>

      <div className="spotlight" aria-hidden="true">
        <span className="spotlight-rim" />
        <span className="spotlight-glint" />
        <span className="spotlight-specular" />
        <span className="spotlight-counter-glint" />
      </div>

      <div className="hero-note">
        MOVE YOUR CURSOR
        <br />
        TO EXPLORE
      </div>
    </section>
  )
}
