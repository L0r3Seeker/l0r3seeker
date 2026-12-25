import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)
import { explorations } from '../data/projects.js'
export function Exploration() {
  return `<section class="block" id="exploration"><div><small class="label">Exploration</small><h2>${tx('Inside Variable', '走进《变量》')}</h2></div><div class="lines">${explorations.map((q) => '<details><summary>' + t(q.title) + '</summary><p>' + t(q.description) + '</p></details>').join('')}</div></section>`
}
