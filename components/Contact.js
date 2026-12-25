import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)
import { siteConfig } from '../data/siteConfig.js'
import { Footer } from './Footer.js'
import { socialIcon } from './socialIcons.js'
const ext = (url, label) => '<a href="' + url + '" target="_blank" rel="noopener">' + label + '</a>'
export function Contact() {
  return `<section id="contact"><div><small class="label">Contact</small><h2>${tx('Get in touch', '保持联系')}</h2>
 <div class="social">${siteConfig.contact.map((q) => ext(q.href, socialIcon(q.label) + t(q.label))).join('')}</div></div>
 ${Footer()}</section>`
}
