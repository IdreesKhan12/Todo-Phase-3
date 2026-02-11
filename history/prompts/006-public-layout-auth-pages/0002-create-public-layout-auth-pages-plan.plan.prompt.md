---
id: 0002
title: Create Public Layout Auth Pages Plan
stage: plan
date: 2026-02-11
surface: agent
model: claude-opus-4-6
feature: 006-public-layout-auth-pages
branch: 006-public-layout-auth-pages
user: idrees_khan
command: /sp.plan
labels: ["layout", "auth-pages", "route-groups", "next-js", "architecture"]
links:
  spec: specs/006-public-layout-auth-pages/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/006-public-layout-auth-pages/plan.md
  - specs/006-public-layout-auth-pages/research.md
  - specs/006-public-layout-auth-pages/data-model.md
  - specs/006-public-layout-auth-pages/contracts/routes.md
  - specs/006-public-layout-auth-pages/quickstart.md
tests:
  - Constitution check: 11 principles evaluated, all applicable PASS
---

## Prompt

/sp.plan

Create:
- Public layout structure
- Protected dashboard layout
- Landing page sections
- Separate Sign In and Sign Up pages
- Route protection logic

Decisions needing documentation:
- Auth page: modal vs dedicated page (choose dedicated pages)
- Redirect behavior after login
- Layout separation strategy (public vs dashboard)
- Navbar conditional rendering logic

Testing strategy:
- Logged-out users see landing page
- Navbar shows Sign In / Sign Up when logged out
- Successful login redirects to /dashboard
- Authenticated users cannot access /signin or /signup
- Logout returns user to landing page
- Responsive layout verified on mobile and desktop

Technical details:
- Use Next.js App Router layout separation
- Public layout for landing and auth routes
- Protected layout for dashboard routes
- Conditional navbar rendering based on auth state
- Organize work in phases:
  Layout Setup → Landing UI → Auth Pages → Route Protection → Validation

## Response snapshot

Generated architecture plan with 5 implementation phases. Phase 0 (Research): 7 decisions documented — route groups for layout separation, dedicated auth pages, layout-level protection, separate navbars per layout, redirect rules, file migration strategy, component architecture. Phase 1 (Design): Route structure using (public) and (dashboard) route groups, 4 new components (PublicNavbar, DashboardNavbar, HeroSection, FeaturesSection), route contracts, quickstart validation checklist. Constitution check: all 11 principles PASS. ~10 new/modified files, frontend-only (no schema changes).

## Outcome

- Impact: Complete architecture plan for frontend layout restructuring with clean separation of public and protected experiences
- Tests: Constitution check PASS (all applicable principles)
- Files: plan.md, research.md, data-model.md, contracts/routes.md, quickstart.md
- Next prompts: /sp.tasks to generate task list
- Reflection: Clean frontend-only feature with well-defined route group pattern. All user decisions pre-specified (dedicated pages, redirect to dashboard, separate navbars).

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Constitution check PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
