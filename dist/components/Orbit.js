import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)
import { everydayApps, favoriteGames } from '../data/orbit.js'
const ext = (url, label) => '<a href="' + url + '" target="_blank" rel="noopener">' + label + '</a>'
export function Orbit() {
  return `<section id="orbit"><small class="label">DAILY ORBIT</small><h2>${t('Software & platforms')}</h2>
 <div class="tools">${everydayApps
   .map((q) => {
     let content = '<img loading="lazy" alt="" src="' + q.icon + '">' + t(q.name)
     return q.url ? ext(q.url, content) : '<div>' + content + '</div>'
   })
   .join('')}<div>${t('and more.')}</div></div>
 <h2 id="games">${tx('Favorite games', '最喜欢的游戏')}</h2><div class="games">${favoriteGames.map((q) => ext(q.href, '<span class="game-art"><img class="game-panel" loading="lazy" alt="" src="' + q.image + '" width="300" height="450"></span><div><strong>' + t(q.title) + '</strong><p>' + t(q.description) + '</p></div>')).join('')}</div><p class="under">${t('and more.')}　 ·　 L0r3Seeker　 ·　 ${t('Friend code')} — ${t('Hidden')}</p></section>`
}
