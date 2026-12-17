import { useState, type MouseEvent } from 'react'
import { brand, nav } from '../content'
import { scrollTo } from '../lib/lenis'
import ProfileDialog from './ProfileDialog'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const go = (e: MouseEvent, href: string) => { e.preventDefault(); setOpen(false); scrollTo(href) }
  const openProfile = () => { setOpen(false); setProfileOpen(true) }
  return (
    <>
      <header className={`nav ${open ? 'is-open' : ''}`}>
        <div className="nav__bar">
          <a href="#top" className="nav__logo" onClick={(e) => go(e, '#top')}>
            <LogoMark /> <span>{brand.name}</span>
          </a>
          <nav className="nav__links">
            {nav.map((l) => <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>{l.label}</a>)}
          </nav>
          <button type="button" className="nav__profile" onClick={openProfile}>Create profile</button>
          <a href="#/call" className="nav__cta">{brand.cta}</a>
          <button className="nav__burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
        </div>
        <div className="nav__sheet">
          {nav.map((l) => <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>{l.label}</a>)}
          <a href="#/call">{brand.cta}</a>
          <button type="button" className="nav__sheet-profile" onClick={openProfile}>Create profile</button>
        </div>
      </header>
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  )
}

export function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="logomark">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 1.5a10.5 10.5 0 0 1 0 21a6 10.5 0 0 0 0-21z" fill="currentColor" />
    </svg>
  )
}