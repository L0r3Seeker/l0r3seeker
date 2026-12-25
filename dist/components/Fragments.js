import { getLanguage, t } from '../i18n.js'
import { icons } from './icons.js'

export const snapshots = [
  {
    src: '/assets/images/fragments/toast.jpg',
    title: 'A toast over dinner',
    zh: '饭桌上的碰杯',
    alt: 'Friends raising drinks with red straws over a shared meal',
    altZh: '朋友们围着餐桌，举起插着红吸管的饮料碰杯',
  },
  {
    src: '/assets/images/fragments/fries.jpg',
    title: 'Fries for everyone',
    zh: '满桌的薯条',
    alt: 'Cartons of fries and wrapped burgers spread across the table',
    altZh: '一桌摊开的薯条和包好的汉堡',
  },
]

export function Fragments() {
  const zh = getLanguage() === 'zh'
  return `<section id="fragments" aria-labelledby="friends-title">
    <small class="label">${t('Life in fragments')}</small>
    <h2 id="friends-title">${zh ? '与朋友们在一起的时光' : 'Time with friends'}</h2>
    <div class="snapshots">
      ${snapshots
        .map(
          (photo, i) => `<button class="snapshot" data-photo="${i}" aria-haspopup="dialog">
        <span class="photo-frame"><img src="${photo.src}" loading="lazy" decoding="async" width="1706" height="1279" alt="${zh ? photo.altZh : photo.alt}"></span>
        <span class="photo-label"><span>${zh ? photo.zh : photo.title}</span>${icons.expand}</span>
      </button>`,
        )
        .join('')}
    </div>
    <dialog class="photo-dialog" aria-labelledby="photo-name">
      <img alt="">
      <div class="photo-tools">
        <span id="photo-name" aria-live="polite"></span>
        <span id="pic-counter"></span>
        <button data-shift="-1" aria-label="${t('Previous image')}">${icons['chevron-left']}</button>
        <button data-shift="1" aria-label="${t('Next image')}">${icons['chevron-right']}</button>
      </div>
      <button class="photo-close" aria-label="${t('CLOSE')}">${icons.x}</button>
    </dialog>
  </section>`
}

export function mountFragments() {
  const section = document.querySelector('#fragments')
  const dialog = section.querySelector('dialog')
  const image = dialog.querySelector('img')
  const zh = getLanguage() === 'zh'
  let current = 0
  function show(index) {
    current = (index + snapshots.length) % snapshots.length
    const photo = snapshots[current]
    image.src = photo.src
    image.alt = zh ? photo.altZh : photo.alt
    dialog.querySelector('#photo-name').textContent = zh ? photo.zh : photo.title
    dialog.querySelector('#pic-counter').textContent = [current + 1, snapshots.length]
      .map((n) => String(n).padStart(2, '0'))
      .join(' / ')
    if (!dialog.open) dialog.showModal()
  }
  function click(e) {
    const button = e.target.closest('button')
    if (button?.hasAttribute('data-photo')) show(Number(button.dataset.photo))
    else if (button?.hasAttribute('data-shift')) show(current + Number(button.dataset.shift))
    else if (button?.matches('.photo-close') || e.target === dialog) dialog.close()
  }
  function keys(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    show(current + (e.key === 'ArrowLeft' ? -1 : 1))
  }
  section.addEventListener('click', click)
  dialog.addEventListener('keydown', keys)
  return () => {
    dialog.close()
    section.removeEventListener('click', click)
    dialog.removeEventListener('keydown', keys)
  }
}
