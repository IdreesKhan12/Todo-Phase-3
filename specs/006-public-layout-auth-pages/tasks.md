# Tasks: Public Layout & Auth Pages

**Input**: Design documents from `/specs/006-public-layout-auth-pages/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/routes.md, quickstart.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `frontend/src/` for all frontend files

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create route group directories and prepare the project structure for layout separation

- [x] T001 Create route group directories: `frontend/src/app/(public)/`, `frontend/src/app/(public)/signin/`, `frontend/src/app/(public)/signup/`, `frontend/src/app/(dashboard)/`, `frontend/src/app/(dashboard)/dashboard/`, `frontend/src/app/(dashboard)/chat/`
- [x] T002 [P] Create component directories: `frontend/src/components/layout/`, `frontend/src/components/landing/`
- [x] T003 Strip root layout `frontend/src/app/layout.tsx` to providers only: remove any direct rendering, keep ThemeProvider and AuthProvider wrappers, Inter font, and global CSS import; the root layout must only wrap children with context providers

**Checkpoint**: Directory structure ready. Root layout is clean.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the navbar components that both route group layouts depend on

**CRITICAL**: No user story work can begin until these navbars exist.

- [x] T004 [P] Create `PublicNavbar` component in `frontend/src/components/layout/PublicNavbar.tsx`: render app name/logo linking to `/`, "Sign In" link to `/signin`, "Sign Up" link to `/signup`; responsive design with hamburger menu on mobile; use Tailwind CSS; use theme CSS variables for light/dark support
- [x] T005 [P] Create `DashboardNavbar` component in `frontend/src/components/layout/DashboardNavbar.tsx`: render app name/logo linking to `/dashboard`, "Dashboard" link, "Chat" link to `/chat`, user email display, theme toggle button, "Logout" button that calls `logout()` from AuthContext and redirects to `/`; responsive with mobile menu; extract relevant navbar code from existing `frontend/src/app/dashboard/page.tsx` and `frontend/src/app/chat/page.tsx`

**Checkpoint**: Both navbar components created and ready for use in layouts.

---

## Phase 3: User Story 1 — Landing Page for New Visitors (Priority: P1)

**Goal**: First-time visitors see a professional landing page at `/` with hero section, features, and CTA buttons.

**Independent Test**: Navigate to `/` while logged out → see landing page with hero, features, Sign In and Sign Up buttons in navbar.

### Implementation for User Story 1

- [x] T006 [P] [US1] Create `HeroSection` component in `frontend/src/components/landing/HeroSection.tsx`: headline text (e.g., "Manage Your Tasks Effortlessly"), description paragraph, two CTA buttons — "Get Started" linking to `/signup` and "Sign In" linking to `/signin`; centered layout, responsive, use theme variables
- [x] T007 [P] [US1] Create `FeaturesSection` component in `frontend/src/components/landing/FeaturesSection.tsx`: grid of 3-4 feature cards highlighting key app capabilities (task management, AI chat assistant, organize & prioritize, cross-device access); each card has an icon/emoji, title, and description; responsive grid (1 col mobile, 2 col tablet, 3-4 col desktop)
- [x] T008 [US1] Create public layout in `frontend/src/app/(public)/layout.tsx`: render `PublicNavbar` above children; check auth state using `useAuth()` — if authenticated, redirect to `/dashboard`; show loading spinner while auth state is loading to prevent layout flash; wrap with `'use client'`
- [x] T009 [US1] Create landing page in `frontend/src/app/(public)/page.tsx`: compose `HeroSection` and `FeaturesSection` components; optionally add a footer section with app tagline; the page itself should be minimal — delegate to section components

**Checkpoint**: Navigate to `/` while logged out — landing page renders with hero, features, and PublicNavbar. Authenticated users are redirected to `/dashboard`.

---

## Phase 4: User Story 2 — Separate Sign In and Sign Up Pages (Priority: P1)

**Goal**: Visitors can sign in at `/signin` or sign up at `/signup` on dedicated pages with cross-links.

**Independent Test**: Navigate to `/signin` → sign-in form renders. Navigate to `/signup` → sign-up form renders. Submit valid credentials → redirect to `/dashboard`.

### Implementation for User Story 2

- [x] T010 [P] [US2] Create Sign In page in `frontend/src/app/(public)/signin/page.tsx`: form with email and password fields, submit button, error display, loading state; call `login()` from `useAuth()`; on success redirect to `/dashboard` via `router.push`; include link "Don't have an account? Sign Up" pointing to `/signup`; styled with Tailwind, centered card layout, responsive; use theme CSS variables
- [x] T011 [P] [US2] Create Sign Up page in `frontend/src/app/(public)/signup/page.tsx`: form with name, email, and password fields, submit button, error display, loading state; call `signup()` from `useAuth()`; on success redirect to `/dashboard` via `router.push`; include link "Already have an account? Sign In" pointing to `/signin`; same card layout styling as Sign In page

**Checkpoint**: Navigate to `/signin` and `/signup` — both forms render correctly. Cross-links work. Successful auth redirects to `/dashboard`.

---

## Phase 5: User Story 3 — Protected Dashboard Layout (Priority: P1)

**Goal**: Authenticated users see dashboard layout with DashboardNavbar on `/dashboard` and `/chat`.

**Independent Test**: Sign in → dashboard loads with DashboardNavbar showing Dashboard, Chat, and Logout. Public navbar is not visible.

### Implementation for User Story 3

- [x] T012 [US3] Create dashboard layout in `frontend/src/app/(dashboard)/layout.tsx`: check auth state using `useAuth()` — if not authenticated, redirect to `/signin`; show loading spinner while auth state is loading; render `DashboardNavbar` above children; wrap with `'use client'`
- [x] T013 [US3] Move and adapt dashboard page: copy `frontend/src/app/dashboard/page.tsx` to `frontend/src/app/(dashboard)/dashboard/page.tsx`; remove the inline navbar section (header with user email, logout button, theme toggle, navigation buttons) since `DashboardNavbar` now handles this; keep all task management logic (TaskList, TaskModal, task fetching, stats) intact
- [x] T014 [US3] Move and adapt chat page: copy `frontend/src/app/chat/page.tsx` to `frontend/src/app/(dashboard)/chat/page.tsx`; remove the inline navbar/header section (navigation buttons, theme toggle, logout) since `DashboardNavbar` now handles this; remove the `ProtectedRoute` wrapper; keep ChatInterface component and all chat logic intact

**Checkpoint**: Sign in → `/dashboard` shows task management with DashboardNavbar. `/chat` shows chat with DashboardNavbar. No inline navbars remain.

---

## Phase 6: User Story 4 — Route Protection and Redirects (Priority: P2)

**Goal**: Unauthenticated users redirected to `/signin` for protected routes. Authenticated users redirected to `/dashboard` for auth routes.

**Independent Test**: Logged out: `/dashboard` → `/signin`. Logged in: `/signin` → `/dashboard`. Logout → `/`.

### Implementation for User Story 4

- [x] T015 [US4] Delete old route files: remove `frontend/src/app/page.tsx` (replaced by `(public)/page.tsx`), remove `frontend/src/app/login/page.tsx` (replaced by `/signin` and `/signup`), remove `frontend/src/app/dashboard/page.tsx` (moved to `(dashboard)/dashboard/`), remove `frontend/src/app/chat/page.tsx` (moved to `(dashboard)/chat/`)
- [x] T016 [US4] Update all internal links and references: search codebase for references to `/login` and update to `/signin`; update any `router.push('/login')` calls in `AuthContext.jsx` or service files; verify `ProtectedRoute.jsx` redirect target is `/signin` (or remove if fully replaced by layout guards); check `frontend/src/services/api.js` 401 handler redirect
- [x] T017 [US4] Verify redirect logic end-to-end: confirm public layout (`(public)/layout.tsx`) redirects authenticated users to `/dashboard`; confirm dashboard layout (`(dashboard)/layout.tsx`) redirects unauthenticated users to `/signin`; confirm logout in `DashboardNavbar` clears session and redirects to `/`

**Checkpoint**: All redirect rules from contracts/routes.md are working. No 404s on old routes. Protected routes inaccessible to unauthenticated users.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Responsive verification, cleanup, and validation

- [x] T018 Verify responsive design on all pages: test landing page, sign-in, sign-up, dashboard, and chat at 320px, 768px, and 1024px+ viewports; fix any layout breakage or horizontal scroll issues
- [x] T019 Verify no layout flash: ensure loading states display correctly in both public and dashboard layouts while auth state is being determined; no brief flash of wrong navbar or wrong page content
- [x] T020 Run quickstart.md validation checklist: verify all items in `specs/006-public-layout-auth-pages/quickstart.md` pass
- [x] T021 Clean up deprecated files: remove `frontend/src/components/auth/ProtectedRoute.jsx` if no longer imported anywhere; remove any unused imports from moved/deleted files

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on T001, T002 — BLOCKS all user stories
- **US1 Landing Page (Phase 3)**: Depends on T004 (PublicNavbar)
- **US2 Auth Pages (Phase 4)**: Depends on T004 (PublicNavbar) via public layout
- **US3 Dashboard Layout (Phase 5)**: Depends on T005 (DashboardNavbar)
- **US4 Route Protection (Phase 6)**: Depends on Phases 3-5 (all pages must exist before deleting old ones)
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Depends on Phase 2 only — independently testable
- **US2 (P1)**: Depends on Phase 2 only — independently testable (uses same public layout as US1)
- **US3 (P1)**: Depends on Phase 2 only — independently testable
- **US4 (P2)**: Depends on US1 + US2 + US3 — cleanup and verification phase

### Parallel Opportunities

- T001 and T002: Directory creation can run in parallel
- T004 and T005: PublicNavbar and DashboardNavbar are independent files
- T006 and T007: HeroSection and FeaturesSection are independent components
- T010 and T011: Sign In and Sign Up pages are independent files
- US1 and US3 can run in parallel (different layouts, different components)
- US2 can run in parallel with US3 (different route groups)

---

## Parallel Example: Phase 2 (Foundational)

```bash
# Launch both navbar components together:
Task: "Create PublicNavbar in frontend/src/components/layout/PublicNavbar.tsx"
Task: "Create DashboardNavbar in frontend/src/components/layout/DashboardNavbar.tsx"
```

## Parallel Example: Phase 3 (User Story 1)

```bash
# Launch both landing page sections together:
Task: "Create HeroSection in frontend/src/components/landing/HeroSection.tsx"
Task: "Create FeaturesSection in frontend/src/components/landing/FeaturesSection.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (directories + root layout)
2. Complete Phase 2: Foundational (PublicNavbar + DashboardNavbar)
3. Complete Phase 3: User Story 1 (landing page)
4. **STOP and VALIDATE**: Landing page works for unauthenticated visitors

### Incremental Delivery

1. Setup + Foundational → Structure ready
2. Add US1 (Landing Page) → Test independently
3. Add US2 (Auth Pages) → Test sign-in/sign-up flows
4. Add US3 (Dashboard Layout) → Test authenticated experience
5. Add US4 (Route Protection) → Delete old files, verify all redirects
6. Polish → Responsive, flash-free, validated

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Each user story is independently testable after its phase
- Old files are NOT deleted until US4 (Phase 6) to avoid breaking anything during development
- All `@/` import paths work regardless of route group nesting
