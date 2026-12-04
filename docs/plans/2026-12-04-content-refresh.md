# Content refresh & polish — design and implementation plan

**Goal:** bring the card up to date (facts as of December 2026) and remove the visible rough edges, without changing the VS Code concept.

**Why:** the site is a showcase card, nothing more. It has no conversion goal; it should simply be correct, consistent and pleasant on every screen.

**Approach:** static content edits in the HTML templates and the terminal data in `src/editor.ts`, two small CSS fixes, one small behaviour (terminal scrolls to its prompt). No new dependencies, no restructuring.

Rejected: a rebuild of the concept (the concept is the asset) and a text-only update (leaves the layout defects in place).

## Facts (source: LinkedIn profile, confirmed by the owner)

| Fact | Value |
|---|---|
| Title | QA & Test Automation Lead · BF Games |
| In IT | since 2016 → "10+ yrs" |
| BF Games | since 2018: TypeScript Developer 2018–2020, QA & Test Automation Team Leader 2020–now |
| Earlier | 314 Apps, Fullstack JavaScript Developer / Test Automation Specialist, 2016–2017; Electrum, Junior Front-End Developer, 2016 |
| Stack line | Playwright · TypeScript · CI/CD · AI/LLM automations |
| Jenkins | 2018–2026, retired — shown as "RIP", not as current stack |
| Team | 8 people (unchanged) |
| Availability | consulting: yes, full-time: no (unchanged) |
| Side project | AVream — github.com/Kacoze/avream (public) |

## Global constraints

- English copy, same dry tone as today.
- Every number that appears in more than one place must agree: test count (spec file, initial terminal, `npm test` output, Actions panel), years, version.
- No link may lead to a private repository.
- Lighthouse stays 100/100, all existing suites stay green; tests that pin old copy are updated, not deleted.
- Zero runtime dependencies stays true.

## Review focus

1. Phone 390 px and 360 px: the header block of `kamil.spec.ts` must not break mid-rule or leave orphan words.
2. Laptop 1280×720: the editor must show the whole header block (12 lines) above the terminal.
3. `prefers-reduced-motion`: terminal still ends at the prompt, nothing animates.
4. Page must not jump or steal focus on load (terminal scroll is inside the panel only; mobile page stays at top).
5. `cat <file>` and sidebar search read the editor lines — new lines must be plain `.ln` rows so both keep working.

## Tasks

### 1. Consistency guard (test first)

- [ ] Add `tests/e2e/consistency.spec.ts`:
  - count of `it(` + `it.skip(` rows in `.editor-view[data-file="spec"]` equals the number in the initial terminal line `Running N tests` and in `npm test` output;
  - Actions panel job line shows the same passed count;
  - no `a[href*="kamil-card"]` anywhere after all windows are injected;
  - text `8 yrs` appears nowhere on the page.
- [ ] Run it, expect failures (10 vs 15, kamil-card link, "8 yrs").

### 2. Facts in the default view (`src/index.html`)

- [ ] Meta description, OG/Twitter title and description, `<title>`, JSON-LD (`jobTitle: "QA & Test Automation Lead"`, add `worksFor`).
- [ ] Header block: name / `QA & Test Automation Lead · BF Games` / `10+ yrs in IT · BF Games since 2018` / `Playwright · TypeScript · CI/CD · AI`. Each text row ≤ 42 characters including the ` *    ` prefix (what fits at 360 px once the minimap is hidden). Drop the padding before the GitHub arrow.
- [ ] Replace the `← explore the sidebar…` row (the sidebar does not exist on phones) with `see also: about.md · package.json`, both names clickable and opening the file.
- [ ] Spec body, 12 active tests + 1 skipped (13 total):
  - experience: `10+ yrs in IT — developer turned QA lead`, `BF Games since 2018 — sportsbook & casino platforms`, `covers frontend & backend — multiple brands`
  - leadership: unchanged three
  - expertise: `Playwright + TypeScript — primary E2E stack`, `CI/CD — tests as quality gates in the pipeline`, `AI/LLM automations — triage, analysis, reporting`, `frontend background — TypeScript, developer mindset`, and `it.skip('Jenkins — 2018–2026, RIP', …)`
  - availability: unchanged two
- [ ] Initial terminal block mirrors it: `Running 13 tests`, a `-` row for the skipped one, `12 passed · 1 skipped`. No blank rows between groups.
- [ ] Output tab: `vite v6.4.2`, real sizes from the build.
- [ ] Source Control "recent commits": keep as is (it describes the site's own code).

### 3. Lazy views (`src/templates/editor-views.html`)

- [ ] `about.md`: quote line, intro (`10+ years in IT making sure code doesn't break in production — first writing it, now leading the people who test it. Still enjoying it.`), new `## Experience` list (three entries from the facts table), new Approach bullet `**AI that removes work**`, new `## Side projects` with AVream link.
- [ ] `package.json`: version `10.0.0`, `tools.ai`, `ci: ["GitHub Actions"]`, `"retired": { "Jenkins": "2018–2026 · RIP" }`.
- [ ] `README.md`: add the terminal hint (`git log` — career history).
- [ ] Update `tests/e2e/content.spec.ts` for the changed strings; add assertions for Experience, AVream link, retired Jenkins.

### 4. Terminal (`src/editor.ts`)

- [ ] `runOutputs.test` = same 13 rows as the initial block; `testLine` gets a `skipped` variant.
- [ ] `git log` prints the career: four rows, newest first, `(HEAD -> main)` on the current role. Update unit + e2e tests that pin the old hashes.
- [ ] `help` mentions that `git log` is the career history.
- [ ] `npm run build` output: vite 6, real sizes.

### 5. Actions window (`src/templates/actions.html`)

- [ ] Commit link → `https://github.com/Kacoze/vsc-portfolio/commits/main`.
- [ ] `test · 12 tests passed`.

### 6. Layout fixes (`src/style.css`, `src/reveal.ts`)

- [ ] Rule rows in the header get class `rule`; on ≤900 px they are `white-space:pre; overflow:hidden` (clip instead of wrap).
- [ ] Hide the minimap on ≤900 px (it costs ~7 characters of line width).
- [ ] `.panel` height `clamp(170px, 30vh, 260px)` so short viewports give the editor room.
- [ ] After the reveal finishes (or immediately under reduced motion) the terminal panel view scrolls to its bottom so the summary and the prompt are visible. Only `pv.scrollTop` changes; no `focus()`, no `scrollIntoView`.
- [ ] Unit test in `tests/unit/reveal.test.ts` for the scroll; e2e in `mobile.spec.ts`: header rule row height equals one line height at 390 and 360 px; `window.scrollY === 0` after load.

### 7. Repo hygiene

- [ ] README: remove the `neofetch` claim, refresh `docs/screenshot.png`, test file list.
- [ ] `npm run typecheck && npm run lint && npm test && npm run test:e2e` all green.

## Review rounds (before deploy)

1. **Plan review ×2** — against the facts table and the code (done before task 1).
2. **Build review 1** — screenshots at 1440×900, 1280×720, 390×844, 360×740; every file opened; every terminal command run; fix findings.
3. **Build review 2** — fresh read of the full diff and of every changed string against the facts table; link check; Lighthouse; fix findings.
4. Deploy: merge to `main` and push. If Cloudflare does not build from git, deploy with `wrangler deploy` (needs a fresh login). Then verify the live site the same way.

## Plan review log

- Round 1: test count corrected to 12 + 1 skipped; header rows re-measured against the real phone width (≤ 42 chars, minimap hidden); sidebar hint replaced because phones have no sidebar; deploy path made explicit.
- Round 2: checked against the code — `cat`/search keep working with plain `.ln` rows; inline height from the resize handle still overrides the new `clamp`; the old test `8 years tenure assertion` is replaced, not kept.

## Addendum — macOS shell (requested during the work)

- Menu bar: active app name follows window focus, static menus, status icons, live clock.
- Dock: redrawn squircle icons (Code, Postman, GitHub Actions, Terminal | GitHub, LinkedIn), magnification, running dots. Terminal puts the cursor in the prompt; the two links open the profiles.
- Windows: rounded corners also when maximized, traffic lights with hover glyphs, grey lights on background windows.
- Wallpaper: CSS gradients instead of a hotlinked photo — the page now makes no third-party request (pinned by a test).
- Explorer and activity bar icons redrawn.

## Build review log

- Round 1 (screenshots): minimized windows stole the active state; terminal prompt had lost its spaces; result columns were not aligned; laptop viewport still cut the header; dock icons overlapped when magnified. All fixed.
- Round 2 (diff, facts, links, phones): prompt wrapped at 360 px; panel tabs wrapped on phones; result rows wrapped on phones. All fixed. Links return 200, JSON-LD parses, Lighthouse 100/100 on both form factors.

## Addendum 2 — working menu bar (requested after the first deploy)

- `src/menubar.ts`: menus are declared as data; each item clicks a control that already exists (sidebar entry, activity-bar button, dock icon, traffic light, terminal input), so the bar cannot drift from the rest of the UI.
- Behaviour: click to open, hover to switch while open, click-away and Escape to close, arrow keys to move, window items disabled when no window is open, drop-down clamped to the viewport.
- Not done on purpose: real ⌘-shortcuts (they would fight the browser's own).

## Post-deploy findings

- CI: `ubuntu-latest` became 26.04 and the pinned Playwright cannot install Chromium there → runners pinned to `ubuntu-24.04`.
- Lighthouse performance 76 on CI: the new menu bar and dock were missing from the critical CSS (CLS 0.79). Rules added; CLS back to 0. The local Lighthouse spec did not catch it — measure with the `lighthouse` CLI when changing first-paint markup.
