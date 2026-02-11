# Quickstart: Public Layout & Auth Pages

**Feature**: 006-public-layout-auth-pages
**Date**: 2026-02-11

## Prerequisites

- Frontend from previous specs running (Next.js 14+ with App Router)
- Backend running with auth endpoints (`/auth/signin`, `/auth/signup`)
- Neon PostgreSQL database with existing user accounts for testing

## Setup Steps

1. **Start the backend** (if not running):
   ```bash
   cd backend
   source venv/bin/activate
   python -m uvicorn src.api.main:app --host 0.0.0.0 --port 8000 --reload
   ```

2. **Start the frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Verify environment**:
   - `NEXT_PUBLIC_API_BASE_URL` is set to backend URL in `frontend/.env`

## Validation Checklist

### Layout Structure
- [ ] `frontend/src/app/(public)/layout.tsx` exists and renders PublicNavbar
- [ ] `frontend/src/app/(dashboard)/layout.tsx` exists and renders DashboardNavbar
- [ ] Root layout only renders providers (no navbar)

### Landing Page
- [ ] Navigate to `/` while logged out → see landing page with hero section
- [ ] Landing page shows feature highlights section
- [ ] Landing page has "Sign In" and "Sign Up" CTA buttons
- [ ] Landing page renders correctly on mobile (320px)

### Auth Pages
- [ ] Navigate to `/signin` → see sign-in form (email + password)
- [ ] Navigate to `/signup` → see sign-up form (name + email + password)
- [ ] Sign In page has "Sign Up" cross-link
- [ ] Sign Up page has "Sign In" cross-link
- [ ] Successful sign-in redirects to `/dashboard`
- [ ] Successful sign-up redirects to `/dashboard`

### Route Protection
- [ ] Unauthenticated: `/dashboard` redirects to `/signin`
- [ ] Unauthenticated: `/chat` redirects to `/signin`
- [ ] Authenticated: `/` redirects to `/dashboard`
- [ ] Authenticated: `/signin` redirects to `/dashboard`
- [ ] Authenticated: `/signup` redirects to `/dashboard`

### Navbar
- [ ] Public pages show: Logo, Sign In, Sign Up
- [ ] Dashboard pages show: Logo, Dashboard, Chat, Logout
- [ ] No flash of wrong navbar during page transitions

### Responsive Design
- [ ] Landing page: mobile (320px), tablet (768px), desktop (1024px+)
- [ ] Sign In page: responsive form layout
- [ ] Sign Up page: responsive form layout
- [ ] Dashboard navbar: responsive with mobile menu
- [ ] Public navbar: responsive with mobile menu

### Logout
- [ ] Click Logout on dashboard → redirected to landing page
- [ ] After logout, navigating to `/dashboard` redirects to `/signin`

## Troubleshooting

### Pages show blank or 404
- Verify route group directories have parentheses: `(public)`, `(dashboard)`
- Check that `page.tsx` exists inside each route directory
- Verify `layout.tsx` exists in each route group

### Redirect loops
- Check that auth state is properly loaded before redirect logic runs
- Ensure loading state is shown during auth check
- Verify localStorage token is properly cleared on logout

### Navbar flicker
- Ensure layout-level loading state prevents rendering until auth is determined
- Check that ThemeProvider is in root layout, not route group layouts
