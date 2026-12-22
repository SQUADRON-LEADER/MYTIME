import { useState, type MouseEvent } from 'react'
import logoUrl from '../../logo.gif'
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
            <LogoMark /> <span className="brand-wordmark">{brand.name}</span>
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
  return <img src={logoUrl} width={size * 2} height={size * 2} aria-hidden="true" className="logomark" />
}