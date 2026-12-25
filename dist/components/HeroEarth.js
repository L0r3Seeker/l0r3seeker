import { arrow } from './shared.js'
import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)

export function HeroEarth() {
  return `<section id="horizon">
 <div class="lead">
 <h1><span>${tx('Beyond', '地平线')}</span> <span class="the">${tx('the', '')}</span> <em>${tx('Horizon', '之外')}</em></h1>
 <p>${tx('Games, interfaces & experiments', '游戏、界面与实验')}</p><a href="#year-2026" aria-haspopup="dialog" class="annual-link">${t('2026 in review')}${arrow}</a></div>
 <a class="scroll" href="#about"><span>${tx('Scroll', '向下滚动')}</span><svg width="16" height="32" fill="none" stroke="currentColor"><path d="M8 0v29m-5-5 5 5 5-5"/></svg></a>
 </section>`
}
