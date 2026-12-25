import { projects } from '../data/projects.js'
import { getLanguage, t } from '../i18n.js'
import { arrow, down } from './shared.js'

export function Projects(items = projects) {
  const zh = getLanguage() === 'zh'
  const number = (n) => String(n).padStart(2, '0')
  return `<section id="projects" aria-labelledby="projects-title" data-layout="grid">
    <div class="work-heading">
      <h2 id="projects-title">${t('Projects')}<sup>${number(items.length)}</sup></h2>
      <a class="skip-projects" href="#exploration">${zh ? '跳过' : 'Skip'}${down}</a>
    </div>
    <div class="entries">
      ${items
        .map((p, i) => {
          const cover = p.images[p.coverIndex] || p.images[0]
          const subtitle = p.clientNames || p.serverAddress || (zh && p.subtitleZh) || p.subtitle || p.engine
          return `<a class="entry" href="#/projects/${p.id}" data-project="${p.id}" aria-haspopup="dialog">
          <div class="still"><img loading="lazy" src="${cover.src}" width="${cover.width}" height="${cover.height}" alt=""></div>
          <span class="ordinal">${number(i + 1)}</span>
          <div class="meta"><strong>${p.englishTitle}</strong><span>${subtitle}</span></div>
          ${arrow}</a>`
        })
        .join('')}
    </div>
  </section>`
}
