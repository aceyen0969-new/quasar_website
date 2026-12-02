import { useEffect, useRef, useState } from 'react'
import './CursorCompanion.css'

const messages = {
  chat: [
    'I run on curiosity and a suspicious amount of Python.',
    'Ask me something. I promise not to overthink it. Probably.',
    'Tiny robot, big language model energy.',
  ],
  send: [
    'Incoming question detected!',
    'Sending your curiosity into the machine.',
    'Message away. I am emotionally prepared.',
  ],
  docs: [
    'The docs are my favorite bedtime reading.',
    'Knowledge unlocked. No keycard required.',
    'A good place to learn how the machinery works.',
  ],
  dashboard: [
    'The command center. Very official. Very shiny.',
    'Numbers! My favorite kind of pixels.',
    'Server status: worth keeping an eye on.',
  ],
  features: [
    'A few of my favorite Quasar capabilities.',
    'Tools, insights, and a little bit of clever engineering.',
  ],
  projects: [
    'Look at all these things being built!',
    'Every project starts with one curious question.',
  ],
  about: [
    'The human behind the keyboard. Important character.',
    'Every good build has a builder behind it.',
  ],
  navigation: [
    'Where to next, explorer?',
    'I have mapped approximately 12 pixels of this universe.',
    'Choose a destination. I will supervise.',
  ],
  default: [
    'Systems online. Following your lead.',
    'Just keeping an eye on the interface.',
    'Beep boop. Carry on.',
  ],
}

function getMessage(target) {
  if (!target) return null

  const link = target.closest('a')
  const href = link?.getAttribute('href') || ''
  const label = [
    target.getAttribute('aria-label'),
    target.textContent,
    link?.textContent,
    href,
    target.className?.toString?.(),
  ].filter(Boolean).join(' ').toLowerCase()

  if (target.closest('.chat-send-button')) return 'send'
  if (href.includes('/chat') || label.includes('ai chat') || label.includes('message quasar')) return 'chat'
  if (href.includes('/docs') || label.includes('documentation') || target.closest('.docs-layout')) return 'docs'
  if (href.includes('/dashboard') || label.includes('dashboard') || target.closest('.dashboard-section')) return 'dashboard'
  if (href.includes('#features') || target.closest('#features')) return 'features'
  if (label.includes('project')) return 'projects'
  if (href.includes('/about') || label.includes('about')) return 'about'
  if (target.closest('nav') || target.closest('.site-header')) return 'navigation'

  return null
}

export default function CursorCompanion() {
  const robotRef = useRef(null)
  const bubbleRef = useRef(null)
  const pointerRef = useRef({ x: -120, y: -120 })
  const positionRef = useRef({ x: -120, y: -120, vx: 0, vy: 0 })
  const frameRef = useRef(0)
  const hideTimerRef = useRef(0)
  const cooldownTimerRef = useRef(0)
  const busyRef = useRef(false)
  const lastTargetRef = useRef(null)
  const messageIndexRef = useRef({})
  const [message, setMessage] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!finePointer.matches || reduceMotion.matches) return undefined

    let active = true

    function animate() {
      if (!active) return

      const position = positionRef.current
      const pointer = pointerRef.current
      const dx = pointer.x - position.x
      const dy = pointer.y - position.y
      position.vx = (position.vx + dx * 0.075) * 0.78
      position.vy = (position.vy + dy * 0.075) * 0.78
      position.x += position.vx
      position.y += position.vy

      const tilt = Math.max(-13, Math.min(13, position.vx * 0.9))
      if (robotRef.current) {
        robotRef.current.style.transform = `translate3d(${position.x + 22}px, ${position.y + 18}px, 0) rotate(${tilt}deg)`
      }
      if (bubbleRef.current) {
        const bubbleX = Math.max(12, Math.min(window.innerWidth - 236, position.x + 54))
        const bubbleY = Math.max(12, Math.min(window.innerHeight - 90, position.y + 22))
        bubbleRef.current.style.left = `${bubbleX}px`
        bubbleRef.current.style.top = `${bubbleY}px`
      }

      frameRef.current = window.requestAnimationFrame(animate)
    }

    function handlePointerMove(event) {
      if (event.pointerType !== 'mouse') return
      pointerRef.current = { x: event.clientX, y: event.clientY }
    }

    function handlePointerOver(event) {
      if (event.pointerType && event.pointerType !== 'mouse') return
      const target = event.target instanceof Element ? event.target : null
      if (!target || busyRef.current) return

      const key = getMessage(target)
      if (!key || lastTargetRef.current === key) return

      lastTargetRef.current = key
      const options = messages[key]
      const index = messageIndexRef.current[key] || 0
      setMessage(options[index % options.length])
      messageIndexRef.current[key] = index + 1
      busyRef.current = true
      setVisible(true)

      window.clearTimeout(hideTimerRef.current)
      window.clearTimeout(cooldownTimerRef.current)
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false)
        cooldownTimerRef.current = window.setTimeout(() => {
          busyRef.current = false
        }, 1000)
      }, 3000)
    }

    function handlePointerOut(event) {
      const next = event.relatedTarget
      if (!(next instanceof Element)) lastTargetRef.current = null
      else {
        const nextKey = getMessage(next)
        if (nextKey !== lastTargetRef.current) lastTargetRef.current = null
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerover', handlePointerOver, true)
    document.addEventListener('pointerout', handlePointerOut, true)
    frameRef.current = window.requestAnimationFrame(animate)

    return () => {
      active = false
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerover', handlePointerOver, true)
      document.removeEventListener('pointerout', handlePointerOut, true)
      window.cancelAnimationFrame(frameRef.current)
      window.clearTimeout(hideTimerRef.current)
      window.clearTimeout(cooldownTimerRef.current)
    }
  }, [])

  return (
    <div className="cursor-companion" aria-hidden="true">
      <div ref={robotRef} className="cursor-companion-robot">
        <span className="companion-antenna" />
        <span className="companion-head">
          <i />
          <i />
        </span>
        <span className="companion-body">
          <i />
        </span>
        <span className="companion-thruster companion-thruster-left" />
        <span className="companion-thruster companion-thruster-right" />
      </div>
      <div ref={bubbleRef} className={`companion-bubble ${visible && message ? 'is-visible' : ''}`}>
        <span className="companion-bubble-label">QUASAR // GUIDE</span>
        <span>{message || 'Systems online. Following your lead.'}</span>
      </div>
    </div>
  )
}
