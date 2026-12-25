import { icons } from './icons.js'
import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)
import { siteConfig } from '../data/siteConfig.js'
import { setLanguage } from '../i18n.js'
const ids = ['horizon', ...siteConfig.nav.map((n) => n.id)]
const getLabels = () => [tx('Home', '首页'), ...siteConfig.nav.map((n) => t(n.label))]
let stopped = false

const motionLabel = () => (stopped ? icons.play : icons.pause) + t(stopped ? 'Resume motion' : 'Pause motion')
export function Navbar() {
  return `<header class="site-header">
 <a class="brand" href="#horizon"><svg width="33" height="23" viewBox="0 0 38 26" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 17a14.5 14.5 0 0 1 28 0M0 18Q19 13 38 18M10 22h18"/><circle cx="29.3" cy="6.8" r="2.7" fill="currentColor" stroke="none"/></svg>L0r3Seeker</a>

 <button id="menu" aria-controls="main-nav" aria-expanded="false">${t('Menu')}<i></i></button></header>
 <nav id="main-nav" hidden>${ids.map((id, i) => '<a href="#' + id + '">' + getLabels()[i] + '</a>').join('')}<div><div class="language-options" data-no-translate><button id="lang">${icons.languages}${tx('中文', 'English')}</button></div><button id="motion">${motionLabel()}</button></div></nav>`
}

export function mountNavbar() {
  const toggle = document.querySelector('#menu'),
    nav = document.querySelector('#main-nav')
  const links = Array.from(nav.querySelectorAll('a'), (link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }))
  function highlight() {
    if (nav.hidden) return
    const active = links.findLast(({ section }) => section.getBoundingClientRect().top <= innerHeight * 0.4)
    for (const item of links) {
      if (item === active) item.link.setAttribute('aria-current', 'location')
      else item.link.removeAttribute('aria-current')
    }
  }
  const open = (on) => {
    nav.hidden = !on
    if (on) highlight()
    toggle.closest('header').classList.toggle('menu-open', on)
    toggle.setAttribute('aria-expanded', on)
  }
  const click = (e) => {
    if (toggle.contains(e.target)) open(nav.hidden)
    else if (e.target.closest('#lang')) {
      setLanguage(getLanguage() === 'zh' ? 'en' : 'zh')
      window.dispatchEvent(new Event('languagechange'))
      document.querySelector('#menu').focus({ preventScroll: true })
    } else if (e.target.closest('#motion')) {
      stopped = !stopped
      nav.querySelector('#motion').innerHTML = motionLabel()
      window.dispatchEvent(new CustomEvent('motiontoggle', { detail: stopped }))
    } else if (!nav.contains(e.target) || e.target.closest('a')) open(false)
  }
  const close = (e) => {
    if (e.key === 'Escape' && !nav.hidden) {
      open(false)
      toggle.focus()
    }
  }
  const blur = (e) => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) open(false)
  }
  document.addEventListener('click', click)
  document.addEventListener('keydown', close)
  document.addEventListener('focusin', blur)
  window.addEventListener('scroll', highlight, { passive: true })
  return () => {
    window.removeEventListener('scroll', highlight)
    document.removeEventListener('click', click)
    document.removeEventListener('keydown', close)
    document.removeEventListener('focusin', blur)
  }
}
