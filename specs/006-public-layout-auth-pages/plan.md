# Implementation Plan: Public Layout & Auth Pages

**Branch**: `006-public-layout-auth-pages` | **Date**: 2026-02-11 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/006-public-layout-auth-pages/spec.md`

## Summary

Restructure the frontend to use Next.js App Router route groups for clean layout separation: a public layout (landing page, sign-in, sign-up) and a protected dashboard layout (dashboard, chat). Replace the combined `/login` page with dedicated `/signin` and `/signup` pages. Implement layout-level route protection instead of per-page `ProtectedRoute` wrappers. Create a professional landing page with hero and features sections.

## Technical Context

**Language/Version**: TypeScript (Next.js 14, React 18)
**Primary Dependencies**: Next.js App Router, React 18, Tailwind CSS, AuthContext (existing)
**Storage**: N/A (frontend-only — no schema changes)
**Testing**: Manual browser testing (responsive + auth flows)
**Target Platform**: Web (desktop + mobile responsive)
**Project Type**: Web application (frontend only for this feature)
**Performance Goals**: Landing page loads in < 2 seconds, no layout flash during auth transitions
**Constraints**: Must preserve existing dashboard and chat functionality, reuse existing AuthContext
**Scale/Scope**: ~10 new/modified files, 4 new components, 2 route group layouts

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Spec-Driven Development | PASS | All changes traced to spec.md FR-001 through FR-017 |
| II | Agentic Execution | PASS | All code generated via Claude Code |
| III | Deterministic Development | PASS | Same spec → same route structure and components |
| IV | Security-First Design | PASS | Route protection at layout level, auth-gated routes |
| V | Separation of Concerns | PASS | Public vs. dashboard layouts cleanly separated |
| VI | Reviewability | PASS | Each phase auditable, file changes traceable to FRs |
| VII | AI Tool-Mediation | N/A | No AI agent changes in this feature |
| VIII | Stateless AI Services | N/A | No AI service changes |
| IX | Deterministic Tooling | N/A | No MCP tool changes |
| X | Clear Responsibility Boundaries | PASS | Layout handles nav, page handles content, context handles state |
| XI | Safety by Design | PASS | JWT auth preserved, route protection enforced at layout level |

**Gate result**: PASS — all applicable principles satisfied.

## Project Structure

### Documentation (this feature)

```text
specs/006-public-layout-auth-pages/
├── plan.md              # This file
├── research.md          # Phase 0 output — 7 research decisions
├── data-model.md        # Phase 1 output — route structure and component inventory
├── quickstart.md        # Phase 1 output — validation checklist
├── contracts/
│   └── routes.md        # Route and navbar contracts
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
frontend/src/
├── app/
│   ├── layout.tsx                    # Root layout (providers only, MODIFIED)
│   ├── (public)/                     # NEW: Public route group
│   │   ├── layout.tsx                # NEW: Public layout with PublicNavbar
│   │   ├── page.tsx                  # NEW: Landing page (replaces old app/page.tsx)
│   │   ├── signin/
│   │   │   └── page.tsx              # NEW: Dedicated Sign In page
│   │   └── signup/
│   │       └── page.tsx              # NEW: Dedicated Sign Up page
│   ├── (dashboard)/                  # NEW: Protected route group
│   │   ├── layout.tsx                # NEW: Dashboard layout with guard + navbar
│   │   ├── dashboard/
│   │   │   └── page.tsx              # MOVED from app/dashboard/page.tsx
│   │   └── chat/
│   │       └── page.tsx              # MOVED from app/chat/page.tsx
│   ├── login/                        # DELETED: replaced by /signin and /signup
│   │   └── page.tsx
│   ├── dashboard/                    # DELETED: moved to (dashboard)/dashboard/
│   │   └── page.tsx
│   └── chat/                         # DELETED: moved to (dashboard)/chat/
│       └── page.tsx
├── components/
│   ├── layout/                       # NEW directory
│   │   ├── PublicNavbar.tsx           # NEW: Navbar for public pages
│   │   └── DashboardNavbar.tsx        # NEW: Navbar for dashboard pages
│   ├── landing/                      # NEW directory
│   │   ├── HeroSection.tsx           # NEW: Landing page hero
│   │   └── FeaturesSection.tsx       # NEW: Landing page features
│   └── auth/
│       └── ProtectedRoute.jsx        # DEPRECATED: no longer used
```

**Structure Decision**: Next.js App Router route groups `(public)` and `(dashboard)` for layout separation. This is the idiomatic pattern for multi-layout Next.js applications.

## Key Decisions

| # | Decision | Rationale | Reference |
|---|----------|-----------|-----------|
| 1 | Route groups for layout separation | Idiomatic Next.js pattern, clean URL paths | research.md #1 |
| 2 | Dedicated sign-in/sign-up pages | User requirement, better UX, bookmarkable | research.md #2 |
| 3 | Layout-level route protection | Applied once for all child routes, replaces per-page wrapper | research.md #5 |
| 4 | Separate navbar per layout | No conditional rendering, no flash, cleaner | research.md #4 |

## Implementation Phases

### Phase 1: Layout Setup
Create route group directories, root layout cleanup, public and dashboard layout files with their navbar components.

**Files**: `app/layout.tsx`, `app/(public)/layout.tsx`, `app/(dashboard)/layout.tsx`, `components/layout/PublicNavbar.tsx`, `components/layout/DashboardNavbar.tsx`

### Phase 2: Landing Page UI
Build the landing page with hero section and features section. Replace the old home page.

**Files**: `app/(public)/page.tsx`, `components/landing/HeroSection.tsx`, `components/landing/FeaturesSection.tsx`

### Phase 3: Auth Pages
Create dedicated sign-in and sign-up pages with cross-links. Remove old combined login page.

**Files**: `app/(public)/signin/page.tsx`, `app/(public)/signup/page.tsx`

### Phase 4: Route Protection & Migration
Move dashboard and chat pages into protected route group. Implement auth redirects at layout level. Remove old page locations.

**Files**: `app/(dashboard)/dashboard/page.tsx`, `app/(dashboard)/chat/page.tsx`, old files removed

### Phase 5: Validation
Verify all routes, redirects, responsive layouts, and edge cases per quickstart.md checklist.

## Risks & Mitigations

1. **Moving files may break imports**: Mitigate by using `@/` path aliases which are project-root relative and unaffected by route group nesting.
2. **Auth state flash during route transitions**: Mitigate by showing loading state in layout until auth is determined.
3. **Old `/login` URL bookmarks break**: Mitigate by documenting migration; optionally add a redirect from `/login` to `/signin`.
