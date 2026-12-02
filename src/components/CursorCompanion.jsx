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
}

const emotions = {
  chat: 'curious',
  send: 'excited',
  docs: 'focused',
  dashboard: 'impressed',
  features: 'curious',
  projects: 'happy',
  about: 'friendly',
  navigation: 'curious',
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
  const characterRef = useRef(null)
  const bubbleRef = useRef(null)
  const pointerRef = useRef({ x: -120, y: -120, vx: 0, vy: 0, lastMove: 0 })
  const positionRef = useRef({ x: -120, y: -120, vx: 0, vy: 0 })
  const frameRef = useRef(0)
  const hideTimerRef = useRef(0)
  const cooldownTimerRef = useRef(0)
  const blinkTimerRef = useRef(0)
  const blinkResetRef = useRef(0)
  const busyRef = useRef(false)
  const lastTargetRef = useRef(null)
  const messageIndexRef = useRef({})
  const sideRef = useRef(1)
  const sideSwitchRef = useRef(0)
  const [message, setMessage] = useState('')
  const [visible, setVisible] = useState(false)
  const [emotion, setEmotion] = useState('idle')
  const [blinking, setBlinking] = useState(false)
  const [pose, setPose] = useState('hover')
  const [presenterVisible, setPresenterVisible] = useState(true)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 760px), (pointer: coarse)')
    const viewport = window.visualViewport

    function updatePresenter() {
      const active = document.activeElement
      const typing = active instanceof HTMLElement && (
        active.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)
      )
      const keyboardOpen = viewport && window.innerHeight - viewport.height > 120
      setPresenterVisible(mobile.matches && !typing && !keyboardOpen)
    }

    updatePresenter()
    mobile.addEventListener('change', updatePresenter)
    viewport?.addEventListener('resize', updatePresenter)
    document.addEventListener('focusin', updatePresenter)
    document.addEventListener('focusout', updatePresenter)
    window.addEventListener('resize', updatePresenter)

    return () => {
      mobile.removeEventListener('change', updatePresenter)
      viewport?.removeEventListener('resize', updatePresenter)
      document.removeEventListener('focusin', updatePresenter)
      document.removeEventListener('focusout', updatePresenter)
      window.removeEventListener('resize', updatePresenter)
    }
  }, [])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!finePointer.matches || reduceMotion.matches) return undefined

    let active = true

    function animate(timestamp) {
      if (!active) return

      const position = positionRef.current
      const pointer = pointerRef.current

      if (!sideSwitchRef.current) sideSwitchRef.current = timestamp
      if (timestamp - sideSwitchRef.current > 4800) {
        sideRef.current *= -1
        sideSwitchRef.current = timestamp
      }

      const targetX = pointer.x + sideRef.current * 84
      const targetY = pointer.y + 30
      const dx = targetX - position.x
      const dy = targetY - position.y

      position.vx = (position.vx + dx * 0.015) * 0.91
      position.vy = (position.vy + dy * 0.015) * 0.91
      position.x += position.vx
      position.y += position.vy

      const speed = Math.min(1, Math.hypot(position.vx, position.vy) / 18)
      const pointerSpeed = Math.hypot(pointer.vx, pointer.vy)
      if (pointerSpeed > 0.55) pointer.dartUntil = timestamp + 720
      const darting = timestamp < (pointer.dartUntil || 0)
      pointer.vx *= 0.9
      pointer.vy *= 0.9
      const bank = Math.max(-22, Math.min(22, position.vx * 0.95))
      const pitch = Math.max(-12, Math.min(12, -position.vy * 0.65))
      const lookX = Math.max(-5, Math.min(5, (pointer.x - position.x) * 0.035))
      const lookY = Math.max(-3, Math.min(3, (pointer.y - position.y) * 0.025))

      if (robotRef.current) {
        robotRef.current.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) rotate(${bank}deg) rotateX(${pitch}deg)`
      }
      if (characterRef.current) {
        characterRef.current.style.setProperty('--look-x', `${lookX}px`)
        characterRef.current.style.setProperty('--look-y', `${lookY}px`)
        characterRef.current.style.setProperty('--head-turn', `${Math.max(-12, Math.min(12, (pointer.x - position.x) * 0.025))}deg`)
        characterRef.current.style.setProperty('--flight-speed', speed.toFixed(2))
        characterRef.current.style.setProperty('--flight-bank', `${bank * -0.35}deg`)
        characterRef.current.classList.toggle('is-darting', darting)
      }
      if (bubbleRef.current) {
        const bubbleWidth = bubbleRef.current.offsetWidth || 220
        const bubbleHeight = bubbleRef.current.offsetHeight || 64
        const bubbleX = pointer.x - bubbleWidth / 2
        const bubbleY = pointer.y - bubbleHeight - 34
        bubbleRef.current.style.left = `${Math.max(12, Math.min(window.innerWidth - bubbleWidth - 12, bubbleX))}px`
        bubbleRef.current.style.top = `${Math.max(12, Math.min(window.innerHeight - bubbleHeight - 12, bubbleY))}px`
      }

      frameRef.current = window.requestAnimationFrame(animate)
    }

    function handlePointerMove(event) {
      if (event.pointerType !== 'mouse') return
      const pointer = pointerRef.current
      const now = performance.now()
      const elapsed = pointer.lastMove ? Math.max(1, now - pointer.lastMove) : 16
      pointer.vx = (event.clientX - pointer.x) / elapsed
      pointer.vy = (event.clientY - pointer.y) / elapsed
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.lastMove = now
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
      setEmotion(emotions[key] || 'curious')
      busyRef.current = true
      setVisible(true)

      window.clearTimeout(hideTimerRef.current)
      window.clearTimeout(cooldownTimerRef.current)
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false)
        setEmotion('idle')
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

    function scheduleBlink() {
      blinkTimerRef.current = window.setTimeout(() => {
        setBlinking(true)
        blinkResetRef.current = window.setTimeout(() => setBlinking(false), 145)
        scheduleBlink()
      }, 2600 + Math.random() * 2600)
    }

    scheduleBlink()
    const poseCycle = ['hover', 'float-sit', 'acrobat', 'hover', 'standing', 'hover']
    let poseIndex = 0
    const poseTimer = window.setInterval(() => {
      poseIndex = (poseIndex + 1) % poseCycle.length
      setPose(poseCycle[poseIndex])
    }, 4300)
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
      window.clearTimeout(blinkTimerRef.current)
      window.clearTimeout(blinkResetRef.current)
      window.clearInterval(poseTimer)
    }
  }, [])

  return (
    <div className="cursor-companion">
      <div ref={robotRef} className="cursor-companion-robot" aria-hidden="true">
        <div ref={characterRef} className={`companion-character pose-${pose} emotion-${emotion} ${blinking ? 'is-blinking' : ''}`}>
          <span className="companion-ground-shadow" />
          <span className="companion-backpack" />
          <span className="companion-leg companion-leg-back" />
          <span className="companion-leg companion-leg-front" />
          <span className="companion-body">
            <span className="companion-chest-light" />
            <span className="companion-body-panel" />
          </span>
          <span className="companion-neck" />
          <span className="companion-head">
            <span className="companion-ear" />
            <span className="companion-face">
              <i className="companion-eye companion-eye-back" />
              <i className="companion-eye companion-eye-front" />
              <i className="companion-mouth" />
              <i className="companion-cheek" />
            </span>
            <span className="companion-head-cap" />
            <span className="companion-antenna" />
          </span>
          <span className="companion-arm companion-arm-back" />
          <span className="companion-arm companion-arm-front" />
          <span className="companion-thruster" />
        </div>
      </div>
      <div ref={bubbleRef} className={`companion-bubble ${visible && message ? 'is-visible' : ''}`} aria-hidden="true">
        <span className="companion-bubble-label">QUASAR // GUIDE</span>
        <span>{message || 'Systems online. Following your lead.'}</span>
      </div>
      <a href="/chat" className={`mobile-presenter ${presenterVisible ? 'is-visible' : ''}`} aria-label="Open Quasar AI chat">
        <div className="mobile-presenter-heading">
          <span className="mobile-presenter-status" />
          <span>QUASAR LIVE</span>
        </div>
        <div className="mobile-presenter-robot">
          <span className="mobile-presenter-antenna" />
          <span className="mobile-presenter-head">
            <i className="mobile-presenter-eye mobile-presenter-eye-left" />
            <i className="mobile-presenter-eye mobile-presenter-eye-right" />
            <i className="mobile-presenter-mouth" />
          </span>
          <span className="mobile-presenter-neck" />
          <span className="mobile-presenter-body">
            <i className="mobile-presenter-core" />
          </span>
          <span className="mobile-presenter-arm mobile-presenter-arm-left" />
          <span className="mobile-presenter-arm mobile-presenter-arm-right" />
          <span className="mobile-presenter-hand mobile-presenter-hand-left" />
          <span className="mobile-presenter-hand mobile-presenter-hand-right" />
        </div>
        <span className="mobile-presenter-caption">Tap to chat</span>
      </a>
    </div>
  )
}
