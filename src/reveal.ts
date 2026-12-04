const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Scrolls only inside the terminal panel — never moves the page or takes focus.
function scrollTerminalToPrompt(): void {
  const pv = document.querySelector<HTMLElement>('.pv[data-pv="terminal"]')
  if (pv) pv.scrollTop = pv.scrollHeight
}

function initTerminalReveal(): void {
  if (reducedMotion) { scrollTerminalToPrompt(); return }
  const lines = document.querySelectorAll<HTMLElement>('.t-line')
  if (!lines.length) return
  let delay = 700
  lines.forEach(line => {
    const isEmpty = line.textContent?.trim() === ''
    setTimeout(() => { line.style.opacity = '1'; scrollTerminalToPrompt() }, delay)
    delay += isEmpty ? 50 : 85
  })
}

if (document.readyState === 'complete') {
  initTerminalReveal()
} else {
  window.addEventListener('load', initTerminalReveal)
}

export {}
