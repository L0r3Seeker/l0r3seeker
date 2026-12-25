import { t, getLanguage } from '../i18n.js'
const tx = (en, zh) => (getLanguage() === 'zh' ? zh : en)
const link = (id, label) => '<a class="action" href="#' + id + '">' + label + '<span>↘</span></a>'
export function Introduction() {
  return `<section id="about"><div class="bio"><small class="label">About</small><h2>${tx('I’m L0r3Seeker.', '我是 L0r3Seeker。')}</h2>
 <p>${tx('I make games, Minecraft clients and websites. Right now I’m building Variable in Godot 4. If a wall becomes the floor, how do you find the way out?', '我做游戏、Minecraft 客户端和网站。最近在用 Godot 4 做《变量》。如果墙变成了地板，你会怎么找到出口？')}</p>${link('projects', t('Explore the work'))}</div></section>`
}
