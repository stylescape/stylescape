# stylescape TODO

Completed items are moved to `CHANGELOG.md`.

## Open (2026-10-10)

- [ ] `.config-templates/eslint.config.js` now imports `eslint-plugin-import-x`; the fleet copy lives in the `@starling-cloud/agents` control plane and needs the same one-line change (import and the `import` plugin key stay as they are). **2026-10-10:** still open; the control plane is outside this repo.
- [ ] About 145 sturnus SCSS entry points (`exe/demo_static/scss/index.scss`, `src/static/scss/index.scss`) have `@use "pkg:stylescape/scss/index.scss"` commented out. **Assessed 2026-10-10, not reactivated:** the stated reason is stale (0.5.1 has the `./scss` export, unit.gl and hue.gl), but the commented path is wrong: `pkg:stylescape/scss/index.scss` does not resolve (the export maps `scss/*` to `src/scss/*/_index.scss`); `pkg:stylescape/scss` compiles (1.3 MB of CSS, with unit.gl 0.3.5 and hue.gl 0.1.2). The four entries that are active today (sturnus-audit, sturnus-idml, sturnus-base, sturnus-template) use the broken path. The demos already get stylescape from `sturnus-demo`'s base template (CDN CSS), so compiling it again would load the theme twice. Leave them commented unless a demo needs a stylescape mixin; if so, use `@use "pkg:stylescape/scss" as *;` and stop loading the CDN CSS there. **2026-10-10:** left as assessed; the entry points live in the sturnus repos, outside this repo.
- [ ] A downstream app (kodw-buurtbasis) still imports 0.3 paths (`pkg:stylescape/scss/dev`, `scss/variables`, `scss/mixins/head_frame/frame_base`), so it cannot move to unit.gl 0.3.5. Decided: migrate it to 0.4 through the VORM theme rollout (no 0.3.19). The path mapping is in `doc/migration-0.4.md`. **2026-10-10:** in progress: another session is migrating kodw-buurtbasis' SCSS to stylescape 0.5 in that repo.
- [ ] `AsideHandler`: read the declared `persist` / `initialState` options (e.g. `data-ss-aside-initial-state="show"`), so an aside can start open on a first visit and remember its state. Today it starts hidden and ignores both, which keeps kodw-buurtbasis on its own `sidebars.ts` (`data-kodw-flipper`) (2026-10-18).
- [ ] Bump `hue.gl` to `^0.2.0`. **2026-10-10:** hue.gl `v0.2.0` is tagged, but its npm publish failed (CI token, see `hue.gl/TODO.md`); 0.5.2 still depends on `^0.1.2`.
- [ ] `npm run lint:ssx` has 0 errors but exits non-zero on `--max-warnings 0`: 330 warnings are not baselined (found 2026-10-10; the same count with the committed ssx, so not caused by the 0.5.2 changes). Fix them or refresh the baseline once the ssx rule changes in progress in that repo land.

## Not planned

- Bootstrap compatibility mapping. The 54 sturnus repos on Bootstrap should migrate to a shared base template, not keep two class vocabularies.
- Aliases for the ad-hoc variables the demos invented (`--primary`, `--gray-500`, `--spacing-md`, `--radius-sm`). Migrate the demos to `--ss-*` tokens instead.

## Open from the 2026-10-10 fleet refresh

- [ ] **Delete the stray remote tag `v0.5.0`.** Its publish build failed (npm 10 crash on a lockfile-free install) and nothing reached npm; 0.5.1 was released from the fixed workflow instead. Deleting a remote tag was left for the owner.

## Open after sweep (2026-10-24)

- [ ] `stylelint` cannot run: `@stylescape/ssx/stylelint` is not installed.

## Asked for by stylescape-pixi (2026-12-08)

Patterns the Pixi Systems apps need that core has no class for, and core bugs
stylescape-pixi works around (its `doc/migration-0.6.md` §10 and `TODO.md`).
The checkerboard from this list shipped in 0.5.7 (`ss-c-figure--checker`).

- [ ] `ss-c-nav__list` has no `display` of its own: the `--vertical` rule (`src/scss/31-modules/nav/_nav.output.scss`) sets `flex-direction` on a block, so the documented `<nav class="ss-c-nav ss-c-nav--vertical"><ul class="ss-c-nav__list">` runs its items on in a line. stylescape-pixi gives the list `display: flex` (`src/scss/look/_navigation.scss`)
- [ ] `ss-c-alert__message` has no rule, but the alert example uses it (`src/jinja/31-modules/alert.html.jinja`): use `ss-c-alert__body` there, or style it
- [ ] `a > code`, `a > kbd` and `a > samp` take the fixed `tokens.$character_code_text_color` (#333) with no dark-mode value (`src/scss/24-appearance/_relocated-surfaces.scss`), so a link round `<code>` is unreadable in dark; bibi-server puts the link inside the code instead
- [ ] A line-diff variant of `ss-c-code-block` (`ss-c-code-block--diff` with `__line--add`, `--del`, `--hunk`; `ss-c-diff` is an image comparison) for dada-persona. Written on the local branch `task/ui` (efb2afe2, in the `stylescape-wt-ui` worktree), not pushed: it waits for the owner's decision to land it, and its session has ended
- [ ] `ss-c-viewport__layer` with anchors (`--top`, `--bottom-center`, …): `ss-c-overlay-panel` placement without the panel surface (gigi-app's stage)
- [ ] An image variant of `ss-c-choice` or `ss-c-segmented` (`--media`), to pick one image from a grid (dada-facelace)
- [ ] A selected row on `ss-c-table` (`tr[aria-current]`); `ss-c-table-highlight` exists only in `_table.sites.scss`
- [ ] `ss-c-meter`, theming `<meter>` (dada-wake)
- [ ] A responsive display utility (shown from `md` up), for dada-server's project switcher label
