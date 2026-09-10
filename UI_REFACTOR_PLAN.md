# AnyMovie UI Refactor Plan

Status: planning complete; UI implementation has not started.

## 1. Goal

Refactor the complete AnyMovie frontend into a coherent, accessible, bilingual movie-catalog experience using UI UX Pro Max as the design-intelligence source. Preserve the current React/Vite application behavior, routes, API contracts, authentication, download workflows, storage keys, and PWA capabilities.

The implementation should feel like a contemporary repertory-cinema index: poster-led, editorial, fast to scan, and excellent in low light. It must not become a generic purple-gradient streaming clone or a marketing landing page.

## 2. Read Before Implementing

Read these in order:

1. `PRODUCT.md` for product truth and boundaries.
2. `design-system/anymovie/MASTER.md` for the global UUPM-derived visual system.
3. `design-system/anymovie/pages/dashboard.md` for dashboard density overrides.
4. This plan.
5. The current page, component, hook, translation, and API files affected by each phase.

UI UX Pro Max is installed locally at `.agents/skills/ui-ux-pro-max/`. Its v2.15.0 CLI was used to generate the baseline with:

```bash
python .agents/skills/ui-ux-pro-max/scripts/search.py "video streaming dark mode" --design-system --variance 6 --motion 3 --density 5 -p "AnyMovie"
```

The generated marketing-page pattern was rejected as a poor fit. The accepted parts are the Video Streaming/OLED category, cinema-dark palette, subtle motion tier, semantic-token approach, accessibility checklist, and responsive targets. The master file records the normalized application pattern.

## 3. Binding Design Direction

### Concept: Midnight Film Index

- Visual source: a modern independent-cinema program and searchable film archive, translated into a digital catalog.
- Visitor mode: **Operate**. The primary job is to find a movie, inspect its details, then stream or download it.
- First viewport: compact masthead, high-prominence search, catalog heading/count, and at least part of the first poster row at common desktop and phone heights.
- Public surfaces: image-led, spacious, editorial hierarchy, decisive titles, quiet metadata.
- Admin surfaces: the same identity with denser spacing, stronger grouping, explicit status, and persistent high-frequency actions.
- Signature behavior: poster focus/hover reveals supporting metadata and a clear open action without moving surrounding layout. Touch layouts show essential metadata and actions persistently.

### Visual rules

- Background: OLED black `#000000`.
- Raised surface/card: `#0C0C0D`; muted surface: `#181818`.
- Primary/secondary structure: `#0F0F23` and `#1E1B4B`.
- Accent and primary action: cinema crimson `#E11D48`.
- Foreground: `#F8FAFC`; muted foreground: `#94A3B8`.
- Border: `#312E81`, used sparingly. Focus ring: white or a verified high-contrast accent pair.
- Semantic status colors must be separate tokens for success, warning, info, and danger. Never rely on color without text or an icon.
- Latin type: Inter. Arabic type: Noto Sans Arabic. Apply by document language; do not force an Arabic font onto English.
- Use a consistent 4/8px spacing system and a small radius scale. Poster frames may be slightly softer than operational controls.
- No ambient purple/pink gradients, generic glass cards, decorative glow fields, emoji icons, autoplay hero video, or oversized marketing hero.
- Reuse Framer Motion. Do not add GSAP. Motion is limited to route continuity, dialog/state transitions, and the first visible poster row.

## 4. Scope and Non-Goals

### In scope

- All existing routes: `/`, `/movie/:id`, `/admin`, `/dashboard`, `/offline`, and not-found.
- Shared shell, navigation, footer, install prompt, dialogs, notifications, forms, loaders, empty/error states, movie cards/grids, pagination, and bulk-progress UI.
- Correct LTR/RTL behavior and localized UI copy.
- Tokenized styling and reusable primitives.
- Keyboard, screen-reader, contrast, reduced-motion, responsive, loading, error, empty, offline, and long-content behavior.
- Tests and deterministic visual fixtures needed to verify the refactor.

### Not in scope

- Backend or database changes.
- New catalog features such as accounts, favorites, ratings, genres, recommendations, payments, or watch history unless the existing API already exposes them.
- Changes to endpoint paths, payload shapes, auth/storage keys, or link-extraction semantics.
- A new logo, product name, or unsupported product/legal claims.
- A light theme in this pass. The selected UUPM style is dark-only.
- Fabricated movie rights, testimonials, usage metrics, or live-status claims.

## 5. Implementation Phases

### Phase 0 — Stabilize the baseline

Purpose: prevent the redesign from hiding existing code-health problems.

1. Run `npm audit fix`, inspect the lockfile diff, and confirm the current `fast-uri` and `nanoid` advisories are removed without a major-version upgrade.
2. Make `npm run lint` pass before visual component migration:
   - Replace synchronous effect-driven derived state in `BulkProgressNotification.jsx`, `InstallPrompt.jsx`, `MovieForm.jsx`, `Navbar.jsx`, `useMovies.js`, `usePWA.js`, and `Home.jsx` with lazy initialization, event-driven updates, keyed remounts, or derived values as appropriate.
   - Remove unused imports/variables in `BulkUploadModal.jsx`, `Layout.jsx`, `Navbar.jsx`, `useAuth.jsx`, `useMovies.js`, `Admin.jsx`, and `Dashboard.jsx`.
   - Replace the `SearchBar.jsx` debounce pattern with a stable timeout/effect or a dedicated `useDebouncedValue` hook that cleans up on unmount.
   - Split non-component exports from `Toast.jsx`, `useAuth.jsx`, and `LanguageContext.jsx` so React Fast Refresh rules pass.
   - Move `PageLoader` and lazy-route declarations out of `main.jsx` as needed for the Fast Refresh rule.
   - Remove unnecessary regex escapes in `utils/helpers.js`.
3. Preserve the currently passing production build and capture the resulting build-size baseline.
4. Add no visual changes in this phase beyond behavior-neutral fixes.

Exit gate: `npm audit --omit=dev`, `npm run lint`, and `npm run build` pass.

### Phase 1 — Establish tokens and UI primitives

1. Refactor `src/index.css` into a small global entry plus explicit layers, for example:
   - `src/styles/tokens.css`: UUPM colors, typography, type scale, space scale, radii, shadows, motion, and z-index tokens.
   - `src/styles/base.css`: body, selection, focus, scrollbar, language-aware type, reduced-motion, and logical-direction rules.
   - `src/styles/utilities.css`: skeleton, visually-hidden/status utilities, safe wrapping, and reusable surface treatments.
2. Set `lang` and `dir` on `document.documentElement` from `LanguageContext`. Remove `direction: rtl` from `body`; the initial English route must render LTR.
3. Use CSS logical properties or Tailwind logical utilities for inline start/end placement. Directional chevrons may flip; universal glyphs such as play, download, close, and search must not.
4. Add one icon dependency, preferably `@phosphor-icons/react`, and replace repeated handwritten SVGs incrementally. Use one weight/stroke language per hierarchy and mark decorative icons `aria-hidden`.
5. Create a deliberately small reusable primitive layer under `src/components/ui/`:
   - `Button` and `IconButton` with primary, secondary, quiet, and danger variants.
   - `Surface`/`Card` for non-interactive and interactive surfaces.
   - `Badge` for quality and link/status labels.
   - `Field`, `Input`, and `Textarea` with label, hint, error, required, disabled, and described-by wiring.
   - `Skeleton`, `StatusMessage`, and `Progress` with correct live-region behavior.
   - `Dialog` foundation with focus trap, initial focus, Escape close, overlay close policy, scroll lock, labelled title, and focus restoration.
6. Avoid a catch-all component framework. Extract a primitive only when at least two existing surfaces need the same behavior.

Exit gate: a Storybook is not required, but every primitive must have a focused test covering keyboard and semantic states.

### Phase 2 — Application shell, navigation, and directionality

Affected files: `src/main.jsx`, `src/components/Layout.jsx`, `src/components/Navbar.jsx`, `src/components/InstallPrompt.jsx`, language context files, and translations.

1. Convert the shell to `min-height: 100dvh` with reserved space for the fixed header and no hidden focused controls.
2. Add a skip link and move focus to the main heading/region on route changes without disrupting pointer users.
3. Redesign the header as a compact dark masthead:
   - Brand at inline start.
   - Home and admin/dashboard destinations with a clear current state.
   - Language switch uses a descriptive accessible name and never depends on a flag.
   - Mobile menu exposes `aria-expanded`, closes after navigation, traps no focus, and maintains 44px minimum targets.
4. Keep the footer visually quiet and concise. Preserve the existing factual disclaimer; do not add claims.
5. Redesign the PWA install prompt as a non-blocking bottom sheet/banner. Respect dismissal history, keep content visible beneath it, and provide explicit install and dismiss labels in both languages.
6. Verify the same information order in English and Arabic, mirrored only where direction calls for it.

Exit gate: keyboard-only navigation succeeds on desktop and mobile-sized layouts in both languages; no English RTL mirroring remains.

### Phase 3 — Home/catalog route

Affected files: `src/pages/Home.jsx`, `src/components/SearchBar.jsx`, `MovieGrid.jsx`, `MovieCard.jsx`, `EmptyState.jsx`, and relevant translations.

1. Replace the oversized centered hero with a compact editorial catalog masthead. Keep the value proposition to one short localized line and make search the focal control.
2. Put `All Movies`/search-results heading, result count, and the first poster row within or immediately after the first viewport.
3. Do not introduce a featured movie unless it is derived deterministically from returned data and works when no results exist.
4. Search behavior:
   - Use a visible label or programmatic label plus helpful instructions.
   - Preserve the 300ms debounce, cancel stale requests, and keep the current query when navigating back.
   - Differentiate initial catalog loading, search loading, zero catalog, zero search results, and network error.
   - Search-empty copy should offer a clear next step such as clearing the query; a public visitor should never see an admin-only “add movie” CTA.
5. Movie card behavior:
   - Poster is the primary visual; reserve its aspect ratio and dimensions to avoid layout shift.
   - Show localized title, year, quality, and download availability with semantic labels.
   - The entire card remains a link with visible focus. Hover enhancement must not be required on touch.
   - Replace large zoom/lift effects with stable surface/overlay changes. Animate only the first visible row and disable under reduced motion.
6. Pagination:
   - Keep route/state preservation.
   - Use localized labels instead of inline language conditionals.
   - Expose current page with `aria-current="page"` and announce result changes without moving focus.

Exit gate: verify 0, 1, 6, 24, and 100+ movie states; long Arabic/English titles; missing/broken posters; slow and failed requests; page navigation and browser Back.

### Phase 4 — Movie detail and download flow

Affected files: `src/pages/Movie.jsx`, shared buttons/badges/status components, helpers, and translations.

1. Break the current large page into focused components such as `MovieIdentity`, `MoviePlayer`, `DownloadList`, and `MovieMetadata` while keeping data fetching at route level.
2. Desktop hierarchy: poster/identity rail plus main action column. Mobile hierarchy: title and essential metadata, primary watch/download action, player, download choices, then supporting description/details.
3. Make the player container stable before media loads. Provide explicit loading, unavailable/unsupported, expired-link, and retry states without a blank rectangle.
4. Treat download links as a structured list:
   - Each row names its source/quality/type when the data exists.
   - Use one clear primary action per row and subordinate copy/refresh controls.
   - Long URLs wrap safely and never create horizontal scroll.
   - Copy feedback is announced politely and never steals focus.
   - Refresh requires auth exactly as today and shows progress on the specific row.
5. Preserve predictable browser Back behavior and catalog scroll/search state.
6. Use locale-aware dates and numbers through translations/helpers rather than scattered `language ===` branches.

Exit gate: embedded, non-embeddable, expired, refreshing, copied, no-links, missing-poster, loading, error, and not-found states all have usable layouts in EN/LTR and AR/RTL.

### Phase 5 — Authentication route

Affected files: `src/pages/Admin.jsx`, auth hook/context split, shared form components, and translations.

1. Keep a single focused authentication panel with a restrained brand cue; remove decorative gradient blobs and glass treatment.
2. Preserve login/register behavior while making mode changes explicit and stable.
3. Add correct `type`, `name`, `autocomplete`, visible labels, required indicators, show/hide password control, disabled/loading submit states, and password-manager/paste support.
4. Put field errors beside fields with `aria-describedby`; on multi-error submit, focus a linked summary, while retaining inline errors.
5. Translate all labels, validation, status, and mode-switch copy. Do not leave Arabic-only strings inside handlers.
6. Redirect authenticated users as today, with a stable route-loading state that does not flash the form.

Exit gate: login/register success and failure, server error, slow request, autofill, keyboard submission, password reveal, and language switch are verified.

### Phase 6 — Dashboard and catalog administration

Affected files: `src/pages/Dashboard.jsx`, `MovieForm.jsx`, `BulkUploadModal.jsx`, `BulkProgressNotification.jsx`, `ConfirmDialog.jsx`, `Modal.jsx`, and translations.

1. Split the 1,000-line dashboard into route-level orchestration plus purpose-built sections:
   - `DashboardHeader` and action toolbar.
   - `CatalogStats` using tabular numerals and descriptive labels.
   - `CatalogToolbar` for search, view mode, selection mode, bulk import, and add movie.
   - `AdminMovieGrid` and `AdminMovieList` sharing selection/action behavior.
   - `SelectionToolbar` for select-all, count, cancel, and destructive bulk action.
2. Follow `pages/dashboard.md`: compact 8-32px spacing, low motion, strong row/card grouping, and no decorative glass visual override.
3. Preserve grid/list mode and selection behavior. Expose view toggles with `aria-pressed`; expose selection counts through a single atomic status region.
4. Essential actions must be visible or available through an accessible overflow menu on pointer, keyboard, and touch. Do not keep edit/delete/extract exclusively in a hover overlay.
5. Make destructive actions visually separate, name the affected movie/count, require confirmation, and keep focus correct after completion. Do not add undo unless the current backend can safely support it.
6. Refactor the movie form into logical field groups with progressive disclosure:
   - Source URL and metadata fetch.
   - Localized identity.
   - Poster/media details.
   - Release/quality/rating metadata.
   - Download links.
   Preserve entered values when fetch or submit fails and warn before discarding unsaved changes.
7. Bulk upload:
   - Keep URL count and auto-extract choice.
   - Validate and summarize invalid entries before submission.
   - Expose progress, processed/success/failure counts, cancel/close rules, and final recovery actions accessibly.
8. Ensure dialogs share the common dialog foundation rather than duplicating overlay/focus behavior.

Exit gate: empty/small/large catalogs; grid/list; selection and select-all across current page; add/edit/delete; metadata fetch; extract; bulk upload; partial failure; progress minimization; EN/AR; keyboard/touch all work.

### Phase 7 — Offline, not-found, loading, toast, and system states

Affected files: `src/pages/Offline.jsx`, `NotFound.jsx`, `LoadingSpinner.jsx`, `Toast.jsx`, and common status components.

1. Give offline and not-found routes the same editorial system and one clear recovery action.
2. Prefer stable skeletons for catalog/detail waits longer than a moment; keep compact spinners for buttons and indeterminate operations.
3. Ensure all status text is translated. Use `aria-busy`, `role="status"`, or `role="alert"` according to urgency.
4. Toasts use one provider, one live region, predictable placement in LTR/RTL, 3-5 second dismissal where appropriate, pause on hover/focus, and a visible dismiss control.
5. Keep focus visible and unobscured by fixed notifications and PWA prompts.

Exit gate: every network-dependent route has distinct loading, empty, error, offline, recovery, and success treatment.

### Phase 8 — Tests, performance, and release QA

1. Add a minimal test stack if absent: Vitest, Testing Library, user-event, jest-dom, axe checks, and Playwright for route/responsive flows.
2. Use deterministic network interception/fixtures based on realistic movie shapes. Do not change the production API path just to enable screenshots.
3. Automated coverage priorities:
   - Language switch updates `html[lang]` and `html[dir]`.
   - Home search debounce, stale-response protection, clear search, and pagination.
   - Card keyboard activation and accessible naming.
   - Dialog focus trap/restore/Escape and destructive confirmation.
   - Auth labels, errors, loading, and redirect.
   - Dashboard grid/list, selection, bulk actions, progress announcements.
   - Movie copy/refresh/error behavior.
4. Accessibility verification:
   - WCAG 2.2 AA target for contrast, keyboard access, focus visibility, non-text contrast, text resize/zoom, labels, status announcements, and no color-only meaning.
   - Axe has no serious/critical findings on every route/state; manually verify behavior automated checks cannot cover.
5. Responsive matrix: 375px, 390px, 768px, 1024px, and 1440px; include phone landscape. Test English and Arabic at the smallest and largest widths.
6. Motion matrix: normal and `prefers-reduced-motion: reduce`. Content and controls must start visible and usable in the reduced path.
7. Performance:
   - Preserve route-level code splitting and PWA output.
   - Avoid adding GSAP or a second animation system.
   - Lazy-load non-critical images, provide responsive image hints where possible, and preserve poster aspect ratio.
   - Do not animate every movie in a long list. Profile before adding memoization; use stable movie IDs as keys.
   - Compare final gzip chunks to the captured baseline and justify any material growth.
8. PWA checks: manifest/installability, service-worker update flow, offline route, cached shell, and poster-cache behavior.
9. Run the final gates:

```bash
npm audit --omit=dev
npm run lint
npm run test
npm run build
npm run test:e2e
```

10. Capture full-page visual evidence for desktop 1440px and mobile 390px in both English and Arabic, plus key dashboard states. Run one batched defect pass, fix material issues together, then perform one confirmation pass.

## 6. Expected File-Level Changes

### Create

- `src/styles/tokens.css`, `src/styles/base.css`, and optionally `src/styles/utilities.css`.
- Focused primitives under `src/components/ui/`.
- Split movie-detail and dashboard feature components under `src/components/movie/` and `src/components/dashboard/`.
- Test helpers, API fixtures/intercepts, and route tests under the repository's chosen test convention.

### Refactor heavily

- `src/index.css`.
- `src/components/Navbar.jsx`, `Layout.jsx`, `SearchBar.jsx`, `MovieCard.jsx`, `Modal.jsx`, `Toast.jsx`, and status/PWA components.
- `src/pages/Home.jsx`, `Movie.jsx`, `Admin.jsx`, and `Dashboard.jsx`.
- `src/i18n/translations.js` and `LanguageContext.jsx`.

### Change carefully

- `src/main.jsx` only for provider/route/focus structure.
- Hooks only where needed to remove lint failures, represent error/retry states, prevent stale updates, or improve state preservation.
- `src/services/api.js`, `src/config/api.js`, and `src/utils/storage.js` must retain their public contracts.
- `vite.config.js` only for asset/font/PWA changes that are explicitly required and tested.

## 7. Commit Strategy

Use small reviewable commits in this order:

1. `chore: stabilize frontend quality gates`
2. `feat: add AnyMovie design tokens and UI primitives`
3. `refactor: rebuild app shell and bilingual navigation`
4. `refactor: redesign catalog and movie detail flows`
5. `refactor: redesign authentication and admin dashboard`
6. `test: cover accessibility responsive and PWA flows`
7. `polish: resolve visual QA findings`

Do not mix backend/API contract changes into these commits.

## 8. Definition of Done

- The selected Midnight Film Index direction is recognizably consistent on every route.
- A user can find a movie and reach its primary action faster than in the current oversized-hero layout.
- English is LTR and Arabic is RTL from initial render, including navigation, text, icons, dialogs, toasts, and pagination.
- Public and admin workflows retain current behavior and API contracts.
- All essential controls work with keyboard, pointer, and touch and remain available without hover.
- Loading, empty, error, offline, success, long-content, and partial-failure states are intentionally designed.
- WCAG 2.2 AA acceptance checks pass; reduced motion and 200% zoom remain usable.
- `npm audit --omit=dev`, lint, tests, production build, and end-to-end checks pass.
- PWA install/update/offline behavior still works.
- Final desktop/mobile EN/AR screenshots show no overflow, clipped text, invisible focus, layout shift, or first-viewport dead space.

## 9. Implementation Assumptions to Reconfirm Only if They Block Work

- Preserve AnyMovie as the name and current logo assets.
- Preserve a dark-only product for this refactor.
- Treat public browsing and admin maintenance as equally important, with different density rather than different brands.
- Use the existing backend contract unchanged and use intercepted test fixtures when the backend is unavailable.
- Do not wait for further aesthetic approval; implement the binding direction above. Ask only when a missing product/API decision would change behavior or require new authority.
