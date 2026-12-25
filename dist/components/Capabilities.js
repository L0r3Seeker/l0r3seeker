import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)

export function Capabilities() {
  return `<section class="block" id="capabilities"><div><small class="label">Services</small><h2>${tx('Don’t let the walls become your horizon.', '别让眼前的围墙，变成能力的边界。')}</h2></div><div class="lines">${['Websites & interfaces', 'Game prototypes', 'Minecraft development', 'Tools & automation'].map((q) => '<a href="mailto:L0r3Seekerx@gmail.com?subject=' + encodeURIComponent(q) + '">' + t(q) + '<span>↗</span></a>').join('')}</div></section>`
}
