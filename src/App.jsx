import HeroArtwork from './components/HeroArtwork'
import CursorCompanion from './components/CursorCompanion'
import CommandPalette from './components/CommandPalette'
import DashboardPreview from './components/DashboardPreview'
import { useEffect, useRef, useState } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { docsPages } from './data/docs'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const SESSION_KEY = 'quasar_session_token'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

function normalizeMarkdown(content) {
  return content.replace(/\\([*_#+.!>-])/g, '$1')
}

const features = [
  {
    number: '01',
    icon: '✦',
    title: 'AI-assisted conversations',
    description:
      'Bring AI-powered assistance into your Discord community through configured providers.',
    tag: 'AI',
  },
  {
    number: '02',
    icon: '◈',
    title: 'Server insights',
    description:
      'Analyze available server information and explore recommendations for improving your community.',
    tag: 'ANALYTICS',
  },
  {
    number: '03',
    icon: '◎',
    title: 'Persistent objectives',
    description:
      'Keep goals and objective history available across conversations with configured persistence.',
    tag: 'MEMORY',
  },
]

const authMessages = {
  cancelled: 'Discord sign-in was cancelled.',
  invalid_state: 'The sign-in request expired or could not be verified. Please try again.',
  missing_code: 'Discord did not return a sign-in code. Please try again.',
  oauth_failed: 'Discord sign-in failed. Please try again.',
  identity_failed: 'We could not verify your Discord account.',
  oauth_unavailable: 'Discord sign-in is temporarily unavailable.',
  not_authorized: 'This Discord account is not authorized to access the dashboard.',
}

function Reveal({ children, as: Tag = 'div', className = '', delay = 0 }) {
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current

    if (!element || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add('is-visible')
          observer.unobserve(element)
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -35px 0px',
      },
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={elementRef}
      className={`reveal-item ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}

function Logo() {
  return (
    <Link className="brand" to="/" aria-label="Quasar home">
      <span className="brand-mark">Q</span>
      <span>
        quasar<span className="brand-period">.</span>
      </span>
    </Link>
  )
}

function Header({ isAuthenticated = false }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Logo />
        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <a href="/#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>
          <NavLink
            to="/docs/getting-started"
            onClick={() => setMenuOpen(false)}
          >
            Documentation
          </NavLink>
          <NavLink to="/chat" onClick={() => setMenuOpen(false)}>
            AI Chat
          </NavLink>
          <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink
            className="nav-cta"
            to={isAuthenticated ? '/dashboard' : '/login'}
            onClick={() => setMenuOpen(false)}
          >
            {isAuthenticated ? 'Open console' : 'Sign in with Discord'}{' '}
            <span>↗</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

function ApiStatusWidget() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let active = true
    async function checkApi() {
      if (!API_BASE_URL) { setStatus('unconfigured'); return }
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 5000)
      try {
        const response = await fetch(`${API_BASE_URL}/health`, { cache: 'no-store', signal: controller.signal })
        if (active) setStatus(response.ok ? 'online' : 'unverified')
      } catch {
        if (active) setStatus('unverified')
      } finally {
        window.clearTimeout(timeout)
      }
    }
    checkApi()
    const interval = window.setInterval(checkApi, 60000)
    return () => { active = false; window.clearInterval(interval) }
  }, [])

  const label = status === 'online' ? 'API RESPONDING' : status === 'checking' ? 'CHECKING API' : status === 'unconfigured' ? 'API NOT CONFIGURED' : 'API STATUS UNVERIFIED'
  return (
    <section className="api-status-strip section-shell" aria-label="Quasar service status">
      <div className="api-status-intro"><span className={`api-status-light api-${status}`} /><div><strong>QUASAR SERVICE CHECK</strong><span>Automatic refresh every 60 seconds</span></div></div>
      <div className="api-status-items"><span><i className="api-status-light api-online" /> WEBSITE <b>LOADED</b></span><span><i className={`api-status-light api-${status}`} /> API <b>{label}</b></span></div>
    </section>
  )
}

function ProjectShowcase() {
  return (
    <section className="project-showcase section-shell" id="projects">
      <div className="section-heading"><div><div className="eyebrow">BUILT IN THE QUASAR UNIVERSE</div><h2>Projects in <span>motion.</span></h2></div><p>A glimpse at the product and the engine behind it.</p></div>
      <div className="project-grid">
        <article className="project-card"><div className="project-card-visual project-visual-web"><span className="project-window-dots">● ● ●</span><div className="project-mini-mark">Q</div><div className="project-mini-lines"><i/><i/><i/></div><span className="project-visual-label">WEB EXPERIENCE / 01</span></div><div className="project-card-body"><span className="project-tag">REACT · VITE · CSS</span><h3>Quasar Website</h3><p>A responsive product experience for exploring Quasar, its assistant, documentation, and server tools.</p><div className="project-card-links"><a href="https://quasar-website.onrender.com" target="_blank" rel="noreferrer">Visit website ↗</a><a href="https://github.com/aceyen0969-new/quasar_website" target="_blank" rel="noreferrer">Source ↗</a></div></div></article>
        <article className="project-card"><div className="project-card-visual project-visual-bot"><span className="project-window-dots">● ● ●</span><div className="project-bot-glyph">✦</div><div className="project-bot-orbit orbit-a"/><div className="project-bot-orbit orbit-b"/><span className="project-visual-label">DISCORD AUTOMATION / 02</span></div><div className="project-card-body"><span className="project-tag">PYTHON · DISCORD · AI</span><h3>Quasar Discord Bot</h3><p>The community-side assistant with AI conversations, moderation utilities, server insights, and objectives.</p><div className="project-card-links"><a href="https://github.com/aceyen0969-new/Quasar" target="_blank" rel="noreferrer">Explore repository ↗</a></div></div></article>
      </div>
    </section>
  )
}

function HomePage() {
  return (
    <>
      <main>
        <section className="hero section-shell">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" />
              AN AI-ASSISTED DISCORD COMPANION
            </div>
            <h1>
              Your server,
              <br />
              <span>smarter</span> by design.
            </h1>
            <p className="hero-description">
              Meet Quasar, a growing Discord bot project built to bring AI
              assistance, server insights, and persistent objectives into one
              place.
            </p>
            <div className="hero-actions">
              <Link
                className="button button-primary"
                to="/docs/getting-started"
              >
                Explore documentation <span>↗</span>
              </Link>
              <a className="button button-secondary" href="#features">
                Discover features <span>↓</span>
              </a>
            </div>
            <div className="hero-footnote">
              <span className="footnote-line" />
              BUILT FOR COMMUNITIES THAT WANT TO GROW
            </div>
          </div>
          <HeroArtwork />
          <div className="hero-bottom-label">
            <span>01 / INTRODUCTION</span>
            <span>AI · INSIGHTS · OBJECTIVES</span>
          </div>
        </section>

        <ApiStatusWidget />
        <section className="trust-strip">
          <Reveal className="section-shell trust-inner">
            <span>ONE PROJECT.</span>
            <span className="trust-divider" />
            <span>MULTIPLE CAPABILITIES.</span>
            <span className="trust-divider" />
            <span>BUILT ITERATIVELY.</span>
          </Reveal>
        </section>

        <section className="features-section section-shell" id="features">
          <Reveal className="section-heading">
            <div>
              <div className="eyebrow">THE QUASAR TOOLKIT</div>
              <h2>
                More clarity.
                <br />
                <span>Less chaos.</span>
              </h2>
            </div>
            <p>
              Useful tools for understanding your server, working with AI, and
              keeping track of what matters.
            </p>
          </Reveal>

          <div className="feature-grid">
            {features.map((feature, index) => (
              <Reveal
                as="article"
                className="feature-card"
                key={feature.number}
                delay={index * 110}
              >
                <div className="feature-card-top">
                  <span className="feature-icon">{feature.icon}</span>
                  <span className="feature-number">{feature.number}</span>
                </div>
                <span className="feature-tag">{feature.tag}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <Link to="/docs/getting-started" className="text-link">
                  Learn more <span>↗</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <ProjectShowcase />
        <Reveal as="section" className="docs-cta section-shell">
          <div className="cta-orb" />
          <div className="eyebrow">YOUR NEXT STEP</div>
          <h2>
            Curiosity is a
            <br />
            <span>good starting point.</span>
          </h2>
          <p>
            Explore the documentation to learn about the project, its setup,
            and its developing capabilities.
          </p>
          <Link className="button button-primary" to="/docs/getting-started">
            Read the documentation <span>↗</span>
          </Link>
        </Reveal>
      </main>
      <Footer />
    </>
  )
}

function LoginPage({ isAuthenticated, authLoading, error }) {
  const location = useLocation()
  const displayError = error || location.state?.authError
  if (authLoading) {
    return (
      <>
        <Header isAuthenticated={isAuthenticated} />
        <main className="not-found">
          <div className="eyebrow">QUASAR AUTHENTICATION</div>
          <h1>Verifying sign-in…</h1>
          <p>Quasar is checking your Discord session.</p>
        </main>
        <Footer />
      </>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <>
      <Header />
      <main className="not-found">
        <div className="eyebrow">
          <span className="status-dot" />
          PRIVATE SERVER CONSOLE
        </div>
        <h1>Welcome back.</h1>
        <p>
          Sign in with Discord to verify your account and access Quasar's
          private dashboard.
        </p>
        {displayError && (
          <p role="alert" style={{ color: '#ff9caa' }}>
            {displayError}
          </p>
        )}
        <button
          className="button button-primary"
          type="button"
          onClick={() => window.location.assign(`${API_BASE_URL}/api/auth/login`)}
        >
          Continue with Discord <span>↗</span>
        </button>
        <p style={{ marginTop: '1.25rem' }}>
          Only the Discord account configured as the owner is authorized.
        </p>
      </main>
      <Footer />
    </>
  )
}

function DashboardPage({ onLogout, isAuthenticated, authLoading }) {
  if (authLoading) {
    return (
      <>
        <Header isAuthenticated={isAuthenticated} />
        <main className="not-found">
          <div className="eyebrow">QUASAR AUTHENTICATION</div>
          <h1>Checking access…</h1>
          <p>Please wait while your session is verified.</p>
        </main>
        <Footer />
      </>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      <Header isAuthenticated />
      <main className="section-shell" style={{ paddingTop: '2rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <div className="eyebrow">PRIVATE WORKSPACE</div>
            <h1 style={{ margin: '0.5rem 0' }}>Quasar dashboard</h1>
            <p>Your authenticated server console.</p>
          </div>
          <button
            type="button"
            className="button button-secondary"
            onClick={onLogout}
          >
            Sign out
          </button>
        </div>
        <DashboardPreview />
      </main>
      <Footer />
    </>
  )
}

function DocsSidebar() {
  return (
    <aside className="docs-sidebar">
      <div className="sidebar-label">DOCUMENTATION</div>
      <div className="sidebar-group-label">GETTING STARTED</div>
      <nav className="docs-nav">
        {docsPages.slice(0, 3).map((page) => (
          <NavLink to={page.path} key={page.path}>
            <span className="sidebar-link-icon">›</span>
            {page.title}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-group-label">FEATURES</div>
      <nav className="docs-nav">
        {docsPages.slice(3, 5).map((page) => (
          <NavLink to={page.path} key={page.path}>
            <span className="sidebar-link-icon">›</span>
            {page.title}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-group-label">SUPPORT</div>
      <nav className="docs-nav">
        {docsPages.slice(5).map((page) => (
          <NavLink to={page.path} key={page.path}>
            <span className="sidebar-link-icon">›</span>
            {page.title}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-note">
        <span className="status-dot" />
        <div>
          <strong>Project documentation</strong>
          <p>Details may change as Quasar develops.</p>
        </div>
      </div>
    </aside>
  )
}

function DocsPage({ isAuthenticated }) {
  const location = useLocation()
  const page =
    docsPages.find((item) => item.path === location.pathname) || docsPages[0]
  const pageIndex = docsPages.findIndex((item) => item.path === page.path)
  const previousPage = docsPages[pageIndex - 1]
  const nextPage = docsPages[pageIndex + 1]

  return (
    <>
      <Header isAuthenticated={isAuthenticated} />
      <main className="docs-layout">
        <DocsSidebar />
        <article className="docs-article">
          <div className="docs-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Documentation</span>
            <span>/</span>
            <span>{page.title}</span>
          </div>
          <div className="eyebrow">QUASAR DOCUMENTATION</div>
          <h1>{page.title}</h1>
          <p className="docs-lead">{page.description}</p>
          <div className="docs-meta">
            <span className="status-dot" /> A GUIDE TO QUASAR
          </div>
          <div className="docs-divider" />
          {page.sections.map((section, index) => (
            <section
              className="docs-section"
              key={section.heading}
              id={`section-${index}`}
            >
              <h2>{section.heading}</h2>
              <p>{section.content}</p>
            </section>
          ))}
          <div className="docs-pagination">
            {previousPage ? (
              <Link to={previousPage.path} className="pagination-card">
                <span>&#8592; PREVIOUS</span>
                <strong>{previousPage.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {nextPage ? (
              <Link
                to={nextPage.path}
                className="pagination-card pagination-next"
              >
                <span>NEXT &#8594;</span>
                <strong>{nextPage.title}</strong>
              </Link>
            ) : (
              <Link to="/" className="pagination-card pagination-next">
                <span>BACK TO</span>
                <strong>Homepage ↗</strong>
              </Link>
            )}
          </div>
        </article>
        <aside className="docs-toc">
          <span>ON THIS PAGE</span>
          {page.sections.map((section, index) => (
            <a href={`#section-${index}`} key={section.heading}>
              {section.heading}
            </a>
          ))}
        </aside>
      </main>
      <Footer />
    </>
  )
}

function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [conversationId, setConversationId] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const storageKey = 'quasar_public_chat_v1'

  useEffect(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(storageKey) || '{}')
      if (Array.isArray(saved.messages)) setMessages(saved.messages)
      if (typeof saved.conversationId === 'string') setConversationId(saved.conversationId)
    } catch {
      window.sessionStorage.removeItem(storageKey)
    }
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, sending])

  useEffect(() => {
    window.sessionStorage.setItem(storageKey, JSON.stringify({ messages, conversationId }))
  }, [messages, conversationId])

  async function sendMessage(event) {
    event.preventDefault()
    const message = input.trim()
    if (!message || sending) return
    setInput('')
    setError('')
    setMessages((current) => [...current, { role: 'user', content: message }])
    setSending(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/website-chat`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ message, ...(conversationId ? { conversationId } : {}) }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Quasar could not answer right now.')
      if (typeof result.answer !== 'string' || !result.answer.trim()) {
        throw new Error('Quasar returned an empty response. Please try again.')
      }
      setConversationId(result.conversationId || conversationId)
      setMessages((current) => [...current, { role: 'assistant', content: result.answer }])
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function startNewChat() {
    setMessages([])
    setConversationId('')
    setInput('')
    setError('')
    window.sessionStorage.removeItem(storageKey)
  }

  async function copyMessage(content) {
    try {
      await navigator.clipboard.writeText(content)
    } catch {
      setError('Clipboard access is unavailable in this browser.')
    }
  }

  return (
    <>
      <Header />
      <main className="chat-page">
        <section className="chat-shell">
          <aside className="chat-sidebar">
            <div className="chat-sidebar-heading">
              <span className="eyebrow">WORKSPACE</span>
              <button type="button" className="chat-new-button" onClick={startNewChat}>＋ New chat</button>
            </div>
            <div className="chat-sidebar-card">
              <span className="chat-sidebar-icon">✦</span>
              <strong>Quasar AI</strong>
              <p>Your assistant for questions, projects, and the Quasar ecosystem.</p>
            </div>
            <div className="chat-sidebar-foot">
              <span className="status-dot" />
              Gemini is the currently confirmed working provider
            </div>
          </aside>
          <section className="chat-main" aria-label="Quasar AI chat">
            <header className="chat-topbar">
              <div>
                <div className="eyebrow">QUASAR ASSISTANT</div>
                <h1>Let's figure it out.</h1>
              </div>
              <button type="button" className="chat-clear-button" onClick={startNewChat} disabled={!messages.length && !error}>New conversation</button>
            </header>
            <div className="chat-transcript" aria-live="polite">
              {!messages.length && (
                <div className="chat-welcome">
                  <div className="chat-welcome-mark">Q</div>
                  <h2>What can I help you with?</h2>
                  <p>Ask about Quasar, development, technology, or anything you're curious about.</p>
                  <div className="chat-suggestions">
                    {['What is Quasar?', 'Explain AI fallback', 'Plan a Discord bot', 'Help debug my code', 'Suggest a server setup', 'Teach me a programming concept'].map((suggestion) => (
                      <button type="button" key={suggestion} onClick={() => setInput(suggestion)}>{suggestion}<span>↗</span></button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((message, index) => (
                <article className={`chat-message chat-message-${message.role}`} key={`${message.role}-${index}`}>
                  <span className="chat-avatar">{message.role === 'assistant' ? 'Q' : 'YOU'}</span>
                  <div className="chat-message-content">
                    <div className="chat-message-label">{message.role === 'assistant' ? 'QUASAR' : 'YOU'}</div>
                    <div className="chat-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{normalizeMarkdown(message.content)}</ReactMarkdown></div>
                    {message.role === 'assistant' && <button type="button" className="chat-copy-button" onClick={() => copyMessage(message.content)}>Copy response</button>}
                  </div>
                </article>
              ))}
              {sending && (
                <div className="chat-thinking"><span className="chat-avatar">Q</span><div><span className="chat-message-label">QUASAR IS THINKING</span><div className="chat-thinking-dots"><i /><i /><i /></div></div></div>
              )}
              <div ref={endRef} />
            </div>
            <div className="chat-composer-wrap">
              {error && <p className="chat-error" role="alert">{error}</p>}
              <form className="chat-composer" onSubmit={sendMessage}>
                <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(event) } }} placeholder="Message Quasar..." rows={2} maxLength={1200} disabled={sending} aria-label="Message Quasar" />
                <div className="chat-composer-bottom">
                  <span>Enter to send · Shift + Enter for a new line</span>
                  <button type="submit" className="chat-send-button" disabled={sending || !input.trim()}>{sending ? 'Sending…' : 'Send'} <span>↑</span></button>
                </div>
              </form>
              <p className="chat-disclaimer">Quasar can make mistakes. Check important information.</p>
            </div>
          </section>
        </section>
      </main>
      <Footer />
    </>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-shell footer-inner">
        <Logo />
        <span>Built step by step. Designed to evolve.</span>
        <span>QUASAR © {new Date().getFullYear()}</span>
      </div>
    </footer>
  )
}

function NotFound({ isAuthenticated }) {
  return (
    <>
      <Header isAuthenticated={isAuthenticated} />
      <main className="not-found">
        <div className="eyebrow">404 / UNKNOWN REGION</div>
        <h1>Lost in space?</h1>
        <p>This page hasn't been mapped yet.</p>
        <Link className="button button-primary" to="/">
          Return home ↗
        </Link>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const ticketHandled = useRef(false)

  const [sessionToken, setSessionToken] = useState(
    () => window.sessionStorage.getItem(SESSION_KEY) || '',
  )
  const [authLoading, setAuthLoading] = useState(
    () => Boolean(new URLSearchParams(window.location.search).get('quasar_ticket')),
  )
  const [authError, setAuthError] = useState('')

  const isAuthenticated = Boolean(sessionToken)

  useEffect(() => {
    const root = document.documentElement
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )

    const updateMotion = () => {
      if (!reduceMotion.matches && 'IntersectionObserver' in window) {
        root.classList.add('motion-enabled')
      } else {
        root.classList.remove('motion-enabled')
      }
    }

    updateMotion()
    reduceMotion.addEventListener?.('change', updateMotion)

    return () => {
      reduceMotion.removeEventListener?.('change', updateMotion)
      root.classList.remove('motion-enabled')
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const ticket = params.get('quasar_ticket')
    const authErrorCode = params.get('quasar_auth_error')

    if (authErrorCode) {
      navigate('/login', {
        replace: true,
        state: {
          authError:
            authMessages[authErrorCode] || 'Sign-in failed. Please try again.',
        },
      })
      return
    }

    if (!ticket || ticketHandled.current) return

    ticketHandled.current = true
    setAuthError('')

    window.history.replaceState({}, '', '/')

    async function exchangeTicket() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/exchange`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
          body: JSON.stringify({ ticket }),
        })

        const result = await response.json().catch(() => ({}))

        if (!response.ok || !result.accessToken) {
          throw new Error(
            result.error || 'Unable to complete Discord sign-in.',
          )
        }

        window.sessionStorage.setItem(SESSION_KEY, result.accessToken)
        setSessionToken(result.accessToken)
        setAuthLoading(false)
        navigate('/dashboard', { replace: true })
      } catch (error) {
        window.sessionStorage.removeItem(SESSION_KEY)
        setSessionToken('')
        setAuthError(error.message || 'Unable to complete Discord sign-in.')
        setAuthLoading(false)
        navigate('/login', { replace: true })
      }
    }

    exchangeTicket()
  }, [location.search, navigate])

  async function handleLogout() {
    const token = window.sessionStorage.getItem(SESSION_KEY)

    try {
      if (token) {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        })
      }
    } catch {
      setAuthError('The server could not confirm logout.')
    } finally {
      window.sessionStorage.removeItem(SESSION_KEY)
      setSessionToken('')
      setAuthLoading(false)
      navigate('/login', { replace: true })
    }
  }

  return (
    <>
      <div className="page-transition" key={location.pathname}>
      <Routes>
      <Route
        path="/"
        element={
          <>
            <Header isAuthenticated={isAuthenticated} />
            <HomePage />
          </>
        }
      />
      <Route
        path="/login"
        element={
          <LoginPage
            isAuthenticated={isAuthenticated}
            authLoading={authLoading}
            error={authError}
          />
        }
      />
      <Route path="/chat" element={<ChatPage />} />
      <Route
        path="/dashboard"
        element={
          <DashboardPage
            isAuthenticated={isAuthenticated}
            authLoading={authLoading}
            onLogout={handleLogout}
          />
        }
      />
      {docsPages.map((page) => (
        <Route
          path={page.path}
          element={<DocsPage isAuthenticated={isAuthenticated} />}
          key={page.path}
        />
      ))}
      <Route
        path="*"
        element={<NotFound isAuthenticated={isAuthenticated} />}
      />
      </Routes>
      </div>
      <CommandPalette />
      <CursorCompanion />
    </>
  )
}
