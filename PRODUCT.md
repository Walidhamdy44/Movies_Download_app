# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Public visitors browse and search a movie catalog, open a movie detail page, and use available streaming or download links.
- Authenticated administrators manage the catalog, enrich movie metadata, extract or refresh download links, and perform single or bulk operations.
- The precise audience geography, age range, and viewing context are open decisions; Arabic and English support indicates a bilingual audience.

## Product Purpose

AnyMovie is an installable movie-library web app that makes a catalog searchable and gives each title a focused viewing and download destination. Success means visitors can find a title quickly and understand which viewing or download option is available, while administrators can maintain the catalog efficiently.

## Positioning

The repository combines a bilingual English/Arabic catalog, true RTL behavior, PWA installation and offline support, and administrator-operated link extraction in one lightweight React application. Whether this is the intended long-term product position is unconfirmed.

## Operating Context

- Public flow: home catalog -> search or paginate -> movie detail -> stream, copy, refresh, or open a download link.
- Admin flow: sign in -> dashboard -> add/edit/delete movies, fetch metadata from a source URL, switch grid/list presentation, select multiple movies, bulk upload URLs, and monitor link-extraction progress.
- The frontend expects a backend API at `VITE_API_URL`; the local default is `http://localhost:8000`.
- The app can be installed as a PWA and caches its shell and poster images. Movie-list navigation state is cached per browser session.

## Capabilities and Constraints

- Existing stack: React 19, React Router 7, Vite 8, Tailwind CSS 4, Framer Motion, and vite-plugin-pwa.
- Existing routes: `/`, `/movie/:id`, `/admin`, `/dashboard`, `/offline`, and a catch-all not-found route.
- Existing interface languages are English and Arabic. Layout, controls, directional icons, and text alignment must work in both LTR and RTL.
- The refactor must preserve current routes, API contracts, authentication behavior, storage keys, PWA behavior, catalog operations, and download-link workflows unless a separately approved functional change is required.
- The intended backend availability for visual QA and the canonical source of realistic test movies are open decisions.

## Brand Commitments

- Existing product name: AnyMovie.
- Existing local icon assets and PWA icons are available under `public/icons/`.
- The code currently presents a dark entertainment interface, but the user has asked for a broad UI refactor using UI UX Pro Max, so the incumbent purple/pink glass styling is evidence rather than a locked visual direction.
- Product voice is short and direct in both English and Arabic. Factual or legal claims must not be invented during the redesign.

## Evidence on Hand

- Product copy and localized labels: `src/i18n/translations.js`.
- Public surfaces: `src/pages/Home.jsx`, `src/pages/Movie.jsx`, `src/pages/Offline.jsx`, and `src/pages/NotFound.jsx`.
- Administrative surfaces: `src/pages/Admin.jsx`, `src/pages/Dashboard.jsx`, `src/components/MovieForm.jsx`, and bulk-operation components.
- Real integration behavior: `src/services/api.js`, `src/hooks/useMovies.js`, and `src/hooks/useAuth.jsx`.
- Visual assets: `src/assets/hero.png`, `public/favicon.svg`, and `public/icons/`.
- A six-item demo movie dataset exists at `src/data/demoMovies.js`, but the live home route currently renders an empty API state when the backend is unavailable.
- No testimonials, usage metrics, licensing evidence, or content-rights documentation are present and none should be fabricated.

## Product Principles

- Put finding and opening a movie ahead of decorative content.
- Make link availability, quality, state, and next actions unambiguous.
- Treat Arabic and English as equal first-class experiences, including layout direction and resilient text behavior.
- Keep administration dense enough for repeated work without hiding destructive or long-running actions.
- Preserve fast loading, installability, offline resilience, and clear recovery states.

## Accessibility & Inclusion

- The code contains some labels and focus styling, but no explicit conformance target is documented.
- The refactor should adopt WCAG 2.2 AA as the proposed acceptance target, pending confirmation, and must include keyboard operation, visible focus, reduced-motion behavior, adequate contrast, semantic status announcements, and 200% zoom/text-resize checks.
