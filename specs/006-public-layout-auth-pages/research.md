# Research: Public Layout & Auth Pages

**Feature**: 006-public-layout-auth-pages
**Date**: 2026-02-11

## Decision 1: Layout Separation Strategy

**Decision**: Use Next.js App Router route groups `(public)` and `(dashboard)` to provide separate layouts for public and protected routes.

**Rationale**: Route groups (parenthesized directories) allow sharing layouts without affecting URL paths. `(public)/layout.tsx` serves landing page and auth pages, while `(dashboard)/layout.tsx` serves all protected routes. This is the idiomatic Next.js App Router pattern.

**Alternatives considered**:
- Single layout with conditional rendering: Rejected — mixes concerns, harder to maintain, causes layout flicker.
- Middleware-based layout switching: Rejected — adds complexity, middleware runs on edge runtime with limited access.

## Decision 2: Auth Page Approach — Dedicated Pages

**Decision**: Create separate `/signin` and `/signup` routes, each with their own page component. Remove the combined `/login` page.

**Rationale**: User explicitly chose dedicated pages over modals. Dedicated pages provide bookmarkable URLs, simpler state management, and better accessibility. Each page has its own form and cross-links to the other.

**Alternatives considered**:
- Modal overlay on landing page: Rejected by user requirement.
- Single page with tabs/toggle (current implementation): Rejected — being replaced by this feature.

## Decision 3: Redirect Behavior After Login

**Decision**: Successful sign-in and sign-up redirect to `/dashboard`. Authenticated users visiting `/`, `/signin`, or `/signup` are redirected to `/dashboard`. Logout redirects to `/` (landing page).

**Rationale**: Standard SaaS application pattern. Dashboard is the primary authenticated experience. Landing page is the public entry point.

**Alternatives considered**:
- Redirect to last visited page: Rejected — adds complexity with minimal benefit for a todo app.
- Redirect to a welcome/onboarding page: Rejected — unnecessary for this app scope.

## Decision 4: Navbar Conditional Rendering

**Decision**: Each layout has its own navbar component. Public layout renders `PublicNavbar` (logo + Sign In + Sign Up). Dashboard layout renders `DashboardNavbar` (logo + Dashboard + Chat + Logout). No single conditional navbar.

**Rationale**: Layout-level separation means each navbar is simply defined in its own layout file. No conditional logic needed — the correct navbar is rendered by virtue of which route group the user is in.

**Alternatives considered**:
- Single Navbar with conditional rendering based on auth state: Rejected — causes flash of wrong navbar during auth state loading, mixes concerns.

## Decision 5: Route Protection Implementation

**Decision**: Route protection at the dashboard layout level. The `(dashboard)/layout.tsx` checks auth state and redirects unauthenticated users. Auth pages in `(public)` redirect authenticated users. Replace the per-page `ProtectedRoute` wrapper.

**Rationale**: Layout-level protection means protection is applied once for all child routes. Eliminates the need to wrap every page in `ProtectedRoute`. Cleaner separation of concerns.

**Alternatives considered**:
- Keep per-page ProtectedRoute wrapper: Rejected — repetitive, easy to forget on new pages.
- Middleware-based protection: Rejected — middleware can't access React context (auth state in localStorage).

## Decision 6: Existing File Migration

**Decision**: Move `dashboard/page.tsx` and `chat/page.tsx` under `(dashboard)` route group. Move landing page to `(public)`. Create new `/signin` and `/signup` under `(public)`. Deprecate `/login`.

**Rationale**: Reorganizing files into route groups requires moving existing pages but preserves their URLs. The old `/login` route is removed in favor of `/signin` and `/signup`.

**Alternatives considered**:
- Keep files in place, add layouts via nesting: Rejected — doesn't achieve clean separation. Route groups are the correct Next.js pattern.

## Decision 7: Component Architecture

**Decision**: Create reusable components: `PublicNavbar`, `DashboardNavbar`, `AuthRedirect` (redirects auth users away from auth pages), `DashboardGuard` (redirects unauth users to signin). Landing page sections as separate components: `HeroSection`, `FeaturesSection`.

**Rationale**: Small, focused components are easier to test, maintain, and reuse. Landing page sections as components allow future composition changes.

**Alternatives considered**:
- Inline all UI in page components: Rejected — violates separation of concerns, harder to maintain.
