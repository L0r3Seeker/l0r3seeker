import { Navbar, mountNavbar } from './components/Navbar.js'
import { HeroEarth } from './components/HeroEarth.js'
import { Introduction } from './components/Introduction.js'
import { mountReviewDialog } from './components/YearInReview.js'
import { Fragments, mountFragments } from './components/Fragments.js'
import { Projects } from './components/Projects.js'
import { Exploration } from './components/Exploration.js'
import { Capabilities } from './components/Capabilities.js'
import { Contact } from './components/Contact.js'
import { Orbit } from './components/Orbit.js'
import { mountProjectRoutes } from './components/ProjectDetail.js'
import { GlobalUniverse, mountGlobalUniverse } from './components/GlobalUniverse.js'
import { mountQuotes } from './components/QuoteBar.js'
import { localize, t } from './i18n.js'
history.scrollRestoration = 'manual'
if (location.hash === '#/orbit') history.replaceState(null, '', '#horizon')
let cleanup = []
function render() {
  const y = scrollY
  cleanup.forEach((fn) => fn())
  document.body.classList.remove('dialog-open')
  document.querySelector('#app').innerHTML =
    `${Navbar()}<main id="home-view">${HeroEarth()}${Introduction()}${Projects()}${Exploration()}${Capabilities()}${Orbit()}${Fragments()}${Contact()}</main>`
  cleanup = [mountNavbar(), mountReviewDialog(), mountProjectRoutes(), mountFragments(), mountQuotes()]
  window.scrollTo({ top: y, behavior: 'instant' })
  document.querySelector('.skip-link').textContent = t('Skip to content')
  localize(document.querySelector('#app'))
  window.dispatchEvent(new Event('viewchange'))
}
document.body.insertAdjacentHTML('afterbegin', GlobalUniverse())
render()
const stopWorld = mountGlobalUniverse()
const copy = async (event) => {
  const button = event.target.closest('[data-copy-server]')
  if (!button) return
  const label = button.querySelector('span')
  try {
    await navigator.clipboard.writeText(button.dataset.copyServer)
    label.textContent = t('Copied')
  } catch {
    label.textContent = t('Copy unavailable')
  }
  setTimeout(() => {
    if (label.isConnected) label.textContent = t('Copy IP ↗')
  }, 2000)
}
document.addEventListener('click', copy)
function highlightEdge(event) {
  if (event.pointerType !== 'mouse') return
  const card = event.target.closest('.entry, .tools a')
  if (!card) return
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--x', event.clientX - rect.left + 'px')
  card.style.setProperty('--y', event.clientY - rect.top + 'px')
}
document.addEventListener('pointermove', highlightEdge, { passive: true })
window.addEventListener('languagechange', render)
if (location.hash === '#works') history.replaceState(null, '', '#projects')
requestAnimationFrame(() => {
  if (!location.hash || location.hash === '#horizon' || location.hash === '#year-2026')
    window.scrollTo({ top: 0, behavior: 'instant' })
  else if (location.hash.startsWith('#/projects/'))
    document.querySelector('#projects').scrollIntoView({ behavior: 'instant' })
  else if (!location.hash.startsWith('#/'))
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
})
window.addEventListener(
  'pagehide',
  () => {
    stopWorld()
    cleanup.forEach((fn) => fn())
    document.removeEventListener('click', copy)
    document.removeEventListener('pointermove', highlightEdge)
    window.removeEventListener('languagechange', render)
  },
  { once: true },
)
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
