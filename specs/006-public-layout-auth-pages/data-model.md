# Data Model: Public Layout & Auth Pages

**Feature**: 006-public-layout-auth-pages
**Date**: 2026-02-11

## Schema Changes

**None.** This feature is frontend-only. No new database tables, columns, or migrations are required. All data models (User, Task, Conversation, Message) remain unchanged.

## Frontend State

### Auth State (existing — no changes)

```
AuthContext {
  user: { id, email, name } | null
  loading: boolean
  isAuthenticated: boolean
  login(email, password): Promise<void>
  signup(name, email, password): Promise<void>
  logout(): void
}
```

### Theme State (existing — no changes)

```
ThemeContext {
  theme: 'light' | 'dark'
  toggleTheme(): void
}
```

## Route Structure (new)

```
/ (root layout — providers only)
├── (public)/              # Public route group
│   ├── layout.tsx         # PublicNavbar + children
│   ├── page.tsx           # Landing page (hero + features + CTA)
│   ├── signin/
│   │   └── page.tsx       # Sign In form
│   └── signup/
│       └── page.tsx       # Sign Up form
├── (dashboard)/           # Protected route group
│   ├── layout.tsx         # DashboardGuard + DashboardNavbar + children
│   ├── dashboard/
│   │   └── page.tsx       # Task management (existing, moved)
│   └── chat/
│       └── page.tsx       # AI chat (existing, moved)
```

## Component Inventory

### New Components

| Component | Location | Purpose |
|-----------|----------|---------|
| PublicNavbar | components/layout/PublicNavbar.tsx | Navbar for public pages (logo, Sign In, Sign Up) |
| DashboardNavbar | components/layout/DashboardNavbar.tsx | Navbar for protected pages (logo, Dashboard, Chat, Logout) |
| HeroSection | components/landing/HeroSection.tsx | Landing page hero with headline + CTA |
| FeaturesSection | components/landing/FeaturesSection.tsx | Landing page feature highlights |

### Modified Files

| File | Change |
|------|--------|
| app/layout.tsx | Strip to providers only (remove direct children rendering) |
| app/(dashboard)/dashboard/page.tsx | Move from app/dashboard/, remove inline navbar |
| app/(dashboard)/chat/page.tsx | Move from app/chat/, remove inline navbar |
| components/auth/ProtectedRoute.jsx | Deprecated — replaced by layout-level guards |

### Deleted Files

| File | Reason |
|------|--------|
| app/login/page.tsx | Replaced by /signin and /signup |
| app/page.tsx | Replaced by (public)/page.tsx |
| app/dashboard/page.tsx | Moved to (dashboard)/dashboard/ |
| app/chat/page.tsx | Moved to (dashboard)/chat/ |
