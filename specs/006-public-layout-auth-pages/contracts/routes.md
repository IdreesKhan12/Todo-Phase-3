# Route Contracts: Public Layout & Auth Pages

**Feature**: 006-public-layout-auth-pages
**Date**: 2026-02-11

## Public Routes (no auth required)

| Route | Page | Layout | Behavior for Auth Users |
|-------|------|--------|------------------------|
| `/` | Landing page | Public | Redirect to `/dashboard` |
| `/signin` | Sign In form | Public | Redirect to `/dashboard` |
| `/signup` | Sign Up form | Public | Redirect to `/dashboard` |

## Protected Routes (auth required)

| Route | Page | Layout | Behavior for Unauth Users |
|-------|------|--------|--------------------------|
| `/dashboard` | Task management | Dashboard | Redirect to `/signin` |
| `/chat` | AI chat | Dashboard | Redirect to `/signin` |

## Redirect Rules

```
IF user is authenticated:
  / → /dashboard
  /signin → /dashboard
  /signup → /dashboard

IF user is NOT authenticated:
  /dashboard → /signin
  /chat → /signin

ON successful login → /dashboard
ON successful signup → /dashboard
ON logout → /
```

## Navbar Contracts

### PublicNavbar (shown on /, /signin, /signup)

| Element | Type | Action |
|---------|------|--------|
| App Logo/Name | Link | Navigate to `/` |
| Sign In | Button/Link | Navigate to `/signin` |
| Sign Up | Button/Link | Navigate to `/signup` |

### DashboardNavbar (shown on /dashboard, /chat)

| Element | Type | Action |
|---------|------|--------|
| App Logo/Name | Link | Navigate to `/dashboard` |
| Dashboard | Link | Navigate to `/dashboard` |
| Chat | Link | Navigate to `/chat` |
| User Email | Text | Display current user email |
| Theme Toggle | Button | Toggle light/dark theme |
| Logout | Button | Clear session, redirect to `/` |
