import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './CommandPalette.css'

const commands = [
  { label: 'Open AI Chat', detail: 'Ask Quasar anything', path: '/chat', icon: '✦' },
  { label: 'Open Documentation', detail: 'Guides and setup', path: '/docs/getting-started', icon: '⌘' },
  { label: 'Open Dashboard', detail: 'Private server console', path: '/dashboard', icon: '▦' },
  { label: 'Go to Projects', detail: 'Explore Quasar projects', section: 'projects', icon: '◇' },
  { label: 'Explore Features', detail: 'Browse the toolkit', section: 'features', icon: '✧' },
  { label: 'Back to Home', detail: 'Return to the beginning', path: '/', icon: '⌂' },
]

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const filtered = commands.filter((command) => `${command.label} ${command.detail}`.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((current) => !current)
      }
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  function run(command) {
    setOpen(false)
    if (command.path) navigate(command.path)
    if (command.section) {
      navigate('/')
      window.setTimeout(() => document.getElementById(command.section)?.scrollIntoView({ behavior: 'smooth' }), 80)
    }
  }

  function onInputKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((current) => Math.min(current + 1, filtered.length - 1))
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((current) => Math.max(current - 1, 0))
    }
    if (event.key === 'Enter' && filtered[active]) {
      event.preventDefault()
      run(filtered[active])
    }
  }

  return (
    <>
      <div className="ambient-particle-layer" aria-hidden="true" />
      <div className="command-palette-hint" aria-hidden="true"><span>⌘</span> K</div>
      {open && <div className="command-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
        <section className="command-dialog" role="dialog" aria-modal="true" aria-label="Quasar command palette">
          <div className="command-search"><span>⌕</span><input ref={inputRef} value={query} onChange={(event) => { setQuery(event.target.value); setActive(0) }} onKeyDown={onInputKeyDown} placeholder="Search pages and actions..." /><kbd>ESC</kbd></div>
          <div className="command-list" role="listbox">
            {filtered.map((command, index) => <button type="button" role="option" aria-selected={active === index} className={active === index ? 'command-item active' : 'command-item'} key={command.label} onMouseEnter={() => setActive(index)} onClick={() => run(command)}><span className="command-icon">{command.icon}</span><span className="command-copy"><strong>{command.label}</strong><small>{command.detail}</small></span><span className="command-enter">↵</span></button>)}
            {!filtered.length && <div className="command-empty">No matching commands. Try another search.</div>}
          </div>
          <footer className="command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>ESC</kbd> Close</span></footer>
        </section>
      </div>}
    </>
  )
}
