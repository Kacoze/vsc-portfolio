import './style.css'
import './wm'
import './editor'
import './menubar'

function loadDeferred(): void {
  import('./reveal')
  import('./lazy')
}

if (document.readyState === 'complete') {
  loadDeferred()
} else {
  window.addEventListener('load', loadDeferred, { once: true })
}

// Menu bar clock — "Fri 4 Dec  11:52", like the one in macOS.
const clock = document.querySelector<HTMLElement>('[data-menubar-clock]')
if (clock) {
  const tick = (): void => {
    const now = new Date()
    const date = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
    const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    clock.textContent = `${date}  ${time}`
  }
  tick()
  setInterval(tick, 15_000)
}
