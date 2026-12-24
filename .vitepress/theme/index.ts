import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import './tokens.css'
import './style.css'

/* Lightbox for content images. VitePress renders markdown images as plain
   <img> tags, so this wires each one up as a button that opens a full-screen
   overlay: the image centred on a dark scrim, an X in the corner to close,
   Escape and a click on the backdrop also close it. Focus returns to the
   image that was activated. */

let trigger = null

function onKeydown(event) {
  if (event.key === 'Escape') closeLightbox()
}

function closeLightbox() {
  const el = document.querySelector('.vp-lightbox')
  if (el) el.remove()
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
  if (trigger && document.contains(trigger)) trigger.focus()
  trigger = null
}

function openLightbox(src, alt, from) {
  closeLightbox()
  trigger = from

  const el = document.createElement('div')
  el.className = 'vp-lightbox'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-modal', 'true')
  el.setAttribute('aria-label', alt || 'Enlarged image')

  const img = document.createElement('img')
  img.className = 'vp-lightbox__img'
  img.src = src
  img.alt = alt || ''

  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'vp-lightbox__close'
  close.setAttribute('aria-label', 'Close')
  close.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
    '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>'

  el.appendChild(img)
  el.appendChild(close)
  document.body.appendChild(el)
  document.body.style.overflow = 'hidden'

  close.addEventListener('click', closeLightbox)
  el.addEventListener('click', (event) => {
    if (event.target === el) closeLightbox()
  })
  document.addEventListener('keydown', onKeydown)

  close.focus()
}

function bindImages() {
  const images = document.querySelectorAll('.vp-doc img')
  images.forEach((img) => {
    if (img.dataset.lightboxBound) return
    img.dataset.lightboxBound = 'true'
    img.setAttribute('tabindex', '0')
    img.setAttribute('role', 'button')
    img.setAttribute('aria-label', img.alt ? `Enlarge image: ${img.alt}` : 'Enlarge image')
    img.classList.add('vp-lightbox-trigger')

    const activate = () => openLightbox(img.currentSrc || img.src, img.alt, img)
    img.addEventListener('click', activate)
    img.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        activate()
      }
    })
  })
}

export default {
  ...DefaultTheme,
  setup() {
    const route = useRoute()
    onMounted(bindImages)
    watch(
      () => route.path,
      () => {
        closeLightbox()
        nextTick(bindImages)
      }
    )
  }
}
