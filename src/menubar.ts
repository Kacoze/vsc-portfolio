// macOS-style menu bar. Every item drives a control that already exists on the page
// (sidebar entry, activity-bar button, dock icon, traffic light, terminal input),
// so the menus can never do something the rest of the UI cannot.

type Action = () => void

interface Item {
  label: string
  run?: Action
  href?: string
  /** Shown greyed out when it returns false at the moment the menu opens. */
  enabled?: () => boolean
}

type Entry = Item | 'separator'

const bar = document.querySelector<HTMLElement>('.menubar')

const $ = <T extends HTMLElement>(sel: string): T | null => document.querySelector<T>(sel)
const click = (sel: string): void => { $(sel)?.click() }

// ── What the items do ──────────────────────────────────────────────────

const showCode: Action = () => click('.dock-icon[data-win="vscode"]')
const showWindow = (id: string): Action => () => click(`.dock-icon[data-win="${id}"]`)

const openFile = (key: string): Action => () => {
  showCode()
  click(`[data-file-sidebar="${key}"]`)
}

const showPanel = (key: string): Action => () => {
  showCode()
  click(`.act-btn[data-panel="${key}"]`)
  if (key === 'search') $<HTMLInputElement>('.panel-view[data-panel="search"] .sb-search')?.focus()
}

const runScript = (name: string): Action => () => {
  showCode()
  click(`.run-list li[data-run="${name}"]`)
}

const focusTerminal: Action = () => click('.dock-icon[data-dock-action="terminal"]')

const terminal = (command: string): Action => () => {
  focusTerminal()
  const input = $<HTMLInputElement>('.term-input')
  if (!input) return
  input.value = command
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
}

const activeWin = (): HTMLElement | null => $('.win.focused')
const hasActiveWin = (): boolean => activeWin() !== null
const trafficLight = (cls: 'r' | 'y' | 'g'): Action => () => {
  activeWin()?.querySelector<HTMLElement>(`.tl .${cls}`)?.click()
}

const copy = (text: string): Action => () => { void navigator.clipboard?.writeText(text) }

const LINKEDIN = 'https://www.linkedin.com/in/kozieradzkikamil/'
const GITHUB = 'https://github.com/kacoze'
const SOURCE = 'https://github.com/Kacoze/vsc-portfolio'

// ── The menus ──────────────────────────────────────────────────────────

const MENUS: Record<string, Entry[]> = {
  system: [
    { label: 'About This Site', run: openFile('readme') },
    { label: 'View Source on GitHub', href: SOURCE },
    'separator',
    { label: 'Contact Kamil…', run: showWindow('postman') },
  ],
  app: [
    { label: 'About Kamil', run: openFile('md') },
    'separator',
    { label: 'Hide Window', run: trafficLight('y'), enabled: hasActiveWin },
    { label: 'Quit', run: trafficLight('r'), enabled: hasActiveWin },
  ],
  file: [
    { label: 'Open kamil.spec.ts', run: openFile('spec') },
    { label: 'Open about.md', run: openFile('md') },
    { label: 'Open package.json', run: openFile('json') },
    { label: 'Open playwright.config.ts', run: openFile('pwconfig') },
    { label: 'Open README.md', run: openFile('readme') },
    { label: 'Open .env', run: openFile('env') },
    { label: 'Open LICENSE', run: openFile('license') },
    'separator',
    { label: 'Close Window', run: trafficLight('r'), enabled: hasActiveWin },
  ],
  edit: [
    { label: 'Copy Page Link', run: copy('https://kamil.kozieradzcy.com') },
    { label: 'Copy LinkedIn Link', run: copy(LINKEDIN) },
    { label: 'Copy GitHub Link', run: copy(GITHUB) },
    'separator',
    { label: 'Find in Files…', run: showPanel('search') },
  ],
  view: [
    { label: 'Explorer', run: showPanel('explorer') },
    { label: 'Search', run: showPanel('search') },
    { label: 'Source Control', run: showPanel('sc') },
    { label: 'Run and Debug', run: showPanel('run') },
    { label: 'Extensions', run: showPanel('ext') },
    'separator',
    { label: 'Terminal', run: focusTerminal },
    { label: 'Toggle Full Size', run: trafficLight('g'), enabled: hasActiveWin },
  ],
  go: [
    { label: 'Go to File…', run: showPanel('search') },
    'separator',
    { label: 'LinkedIn', href: LINKEDIN },
    { label: 'GitHub', href: GITHUB },
    { label: 'AVream (side project)', href: 'https://github.com/Kacoze/avream' },
  ],
  run: [
    { label: 'Run Tests', run: runScript('test') },
    { label: 'Run Build', run: runScript('build') },
    { label: 'Run Lint', run: runScript('lint') },
    { label: 'Run Deploy', run: runScript('deploy') },
    'separator',
    { label: 'Send a Message…', run: showWindow('postman') },
  ],
  terminal: [
    { label: 'New Terminal', run: focusTerminal },
    { label: 'Clear', run: terminal('clear') },
    'separator',
    { label: 'Run: git log (career history)', run: terminal('git log') },
    { label: 'Run: help', run: terminal('help') },
  ],
  window: [
    { label: 'Minimize', run: trafficLight('y'), enabled: hasActiveWin },
    { label: 'Zoom', run: trafficLight('g'), enabled: hasActiveWin },
    'separator',
    { label: 'Code', run: showCode },
    { label: 'Postman', run: showWindow('postman') },
    { label: 'Actions', run: showWindow('actions') },
  ],
  help: [
    { label: 'Terminal Commands', run: terminal('help') },
    { label: 'About This Site', run: openFile('readme') },
    'separator',
    { label: 'Contact Kamil…', run: showWindow('postman') },
  ],
}

// ── Behaviour ──────────────────────────────────────────────────────────

let open: { button: HTMLElement; menu: HTMLElement } | null = null

function buildMenu(id: string): HTMLElement {
  const menu = document.createElement('div')
  menu.className = 'mb-menu'
  menu.setAttribute('role', 'menu')
  menu.dataset.menuFor = id

  for (const entry of MENUS[id]) {
    if (entry === 'separator') {
      const sep = document.createElement('div')
      sep.className = 'mb-sep'
      sep.setAttribute('role', 'separator')
      menu.appendChild(sep)
      continue
    }
    const el = document.createElement(entry.href ? 'a' : 'button')
    el.className = 'mb-entry'
    el.setAttribute('role', 'menuitem')
    el.tabIndex = -1
    el.textContent = entry.label
    if (el instanceof HTMLAnchorElement) {
      el.href = entry.href!
      el.target = '_blank'
      el.rel = 'noopener noreferrer'
    } else {
      el.type = 'button'
      if (entry.enabled && !entry.enabled()) el.disabled = true
    }
    el.addEventListener('click', () => {
      closeMenu()
      entry.run?.()
    })
    menu.appendChild(el)
  }
  return menu
}

function entries(menu: HTMLElement): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>('.mb-entry:not(:disabled)')]
}

function openMenu(button: HTMLElement, focusFirst = false): void {
  if (!bar) return
  closeMenu()
  const menu = buildMenu(button.dataset.menu!)
  bar.appendChild(menu)
  const maxLeft = bar.clientWidth - menu.offsetWidth - 6
  menu.style.left = Math.max(6, Math.min(button.offsetLeft - 4, maxLeft)) + 'px'
  button.setAttribute('aria-expanded', 'true')
  open = { button, menu }
  if (focusFirst) entries(menu)[0]?.focus()
}

function closeMenu(): void {
  if (!open) return
  open.button.setAttribute('aria-expanded', 'false')
  open.menu.remove()
  open = null
}

function init(): void {
  if (!bar) return
  const buttons = [...bar.querySelectorAll<HTMLElement>('.mb-item[data-menu]')]

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (open?.button === button) closeMenu()
      else openMenu(button)
    })
    // with one menu open, moving along the bar switches menus — as on macOS
    button.addEventListener('mouseenter', () => {
      if (open && open.button !== button) openMenu(button)
    })
  }

  bar.querySelector<HTMLElement>('[data-menubar-search]')?.addEventListener('click', showPanel('search'))

  document.addEventListener('mousedown', e => {
    if (open && !bar.contains(e.target as Node)) closeMenu()
  })

  bar.addEventListener('keydown', e => {
    const current = document.activeElement as HTMLElement | null
    const onButton = current ? buttons.indexOf(current) : -1

    if (e.key === 'Escape' && open) {
      const button = open.button
      closeMenu()
      button.focus()
      return
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const from = open ? buttons.indexOf(open.button) : onButton
      if (from < 0) return
      e.preventDefault()
      const step = e.key === 'ArrowRight' ? 1 : -1
      const next = buttons[(from + step + buttons.length) % buttons.length]
      next.focus()
      if (open) openMenu(next, true)
      return
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!open) {
        if (onButton < 0) return
        e.preventDefault()
        openMenu(buttons[onButton], true)
        return
      }
      e.preventDefault()
      const list = entries(open.menu)
      const at = current ? list.indexOf(current) : -1
      const step = e.key === 'ArrowDown' ? 1 : -1
      list[(at + step + list.length) % list.length]?.focus()
    }
  })
}

init()

export {}
