import { getLanguage, t } from '../i18n.js'
import { projects } from '../data/projects.js'
import { arrow } from './shared.js'

const text = (en, zh) => (getLanguage() === 'zh' ? zh : en)
const findProject = (id) => projects.find((p) => p.id === id)

// These are selected moments from 2026, intentionally independent of the order of the portfolio.
const moments = [
  { id: 'minecraft-server', frame: 5, title: ['Sunset over the tracks', '铁轨上的日落'] },
  { id: 'minecraft-server', frame: 4, title: ['Building together', '一起盖房子'] },
  { id: 'variable', frame: 3, title: ['Changing gravity in Variable', '在《变量》里改变重力'] },
  { id: 'minecraft-server', frame: 1, title: ['Looking up from the plaza', '从广场仰望'] },
]

function milestones() {
  const items = [
    [
      findProject('minecraft').startDate,
      '#/projects/minecraft',
      'Started MythosClient and SoreinClient',
      '开始开发 MythosClient 和 SoreinClient',
    ],
    [
      findProject('variable').startDate,
      '#/projects/variable',
      'Started prototyping Variable in Godot 4',
      '用 Godot 4 开始做《变量》原型',
    ],
    [
      '2026-10-19',
      '#/projects/earthol',
      'Added appearance settings to Earthol.vip',
      '给 Earthol.vip 加上外观自定义',
    ],
    ['2026-11-04', '#horizon', 'Connected this site to l0r3seeker.vip', '给这个网站绑定了 l0r3seeker.vip'],
  ]
  const formatter = new Intl.DateTimeFormat(text('en-US', 'zh-CN'), {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  return items
    .map(
      ([
        date,
        href,
        en,
        zh,
      ]) => `<li><a href="${href}" ${href.startsWith('#/') ? 'aria-haspopup="dialog"' : ''}>
    <time datetime="${date}">${formatter.format(new Date(date))}</time><span>${text(en, zh)}</span>${arrow}</a></li>`,
    )
    .join('')
}

function caption(index) {
  const { id, frame, title } = moments[index]
  return `<a href="#/projects/${id}/image/${frame}" aria-haspopup="dialog">${text(...title)}${arrow}</a>`
}

export function YearInReview() {
  return `<section id="year-2026" aria-labelledby="year-title">
   <div class="year-panorama" role="group" aria-label="${text('Snapshots from 2026', '2026 年的几个瞬间')}">
    ${moments
      .map(({ id, frame }, i) => {
        const photo = findProject(id).images[frame - 1]
        return `<img class="year-photo" src="${photo.src}" loading="lazy" width="${photo.width}" height="${photo.height}" alt="${t(photo.alt)}" aria-hidden="${i !== 0}">`
      })
      .join('')}
    <h2 id="year-title"><small class="label">${text('Year in review', '年度回顾')}</small>2026</h2>
    <div class="year-controls">
     <span class="year-caption" aria-live="polite">${caption(0)}</span>
     <button type="button" data-step="-1" aria-label="${t('Previous image')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
     <span class="year-position">01 / 0${moments.length}</span>
     <button type="button" data-step="1" aria-label="${t('Next image')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
    </div>
   </div>
   <div class="year-journal">
    <div>
     <h3>${text('What does this button do?', '按下这个按钮，会怎样？')}</h3>
     <p>${text('In June I started working on two Minecraft clients. In July I started Variable. Both have menus full of switches. In the clients, a switch turns a feature on. In Variable, it can turn a wall into the floor.', '六月，我开始做两个 Minecraft 客户端。七月，我开始做《变量》。两个项目的界面上都有一排排开关。在客户端里，点一下就能开启一项功能。在《变量》里，点一下，眼前的墙就成了脚下的地板。')}</p>
     <p>${text('I also kept working on the Minecraft server I started in 2025. One screenshot catches two players in diamond armor, standing inside a house that doesn’t have a roof yet.', '去年开的 Minecraft 服务器，今年我也在继续维护。有张截图里，两个人穿着一身钻石甲，站在还没来得及封顶的木屋里。')}</p>
    </div>
    <ol aria-label="${text('2026 milestones', '2026 年的重要节点')}">${milestones()}</ol>
   </div>
 </section>`
}

function mountYearInReview() {
  const area = document.querySelector('.year-panorama')
  const photos = area.querySelectorAll('.year-photo')
  let index = 0
  function change(event) {
    const button = event.target.closest('[data-step]')
    if (!button) return
    index = (index + Number(button.dataset.step) + moments.length) % moments.length
    photos.forEach((photo, i) => photo.setAttribute('aria-hidden', String(i !== index)))
    area.querySelector('.year-caption').innerHTML = caption(index)
    area.querySelector('.year-position').textContent =
      String(index + 1).padStart(2, '0') + ' / ' + String(moments.length).padStart(2, '0')
  }
  area.addEventListener('click', change)
  return () => area.removeEventListener('click', change)
}

export function mountReviewDialog() {
  const trigger = document.querySelector('.annual-link')
  const dialog = document.createElement('dialog')
  dialog.className = 'review-dialog'
  dialog.setAttribute('aria-labelledby', 'year-title')
  document.body.append(dialog)
  let unmount
  function close() {
    if (!dialog.open) return
    dialog.close()
    unmount?.()
    dialog.replaceChildren()
    trigger.focus({ preventScroll: true })
  }
  function dismiss(event) {
    event.preventDefault()
    history.replaceState(null, '', '#horizon')
    close()
  }
  function route() {
    if (location.hash !== '#year-2026') {
      if (!location.hash.startsWith('#/projects/')) close()
      return
    }
    if (dialog.open) return
    dialog.innerHTML = `<div class="review-tools"><button autofocus>${text('Back to home', '返回首页')} <span aria-hidden="true">×</span></button></div>${YearInReview()}`
    dialog.querySelector('.review-tools button').onclick = dismiss
    unmount = mountYearInReview()
    dialog.showModal()
    dialog.scrollTop = 0
  }
  dialog.addEventListener('cancel', dismiss)
  window.addEventListener('hashchange', route)
  route()
  return () => {
    window.removeEventListener('hashchange', route)
    close()
    dialog.remove()
  }
}
