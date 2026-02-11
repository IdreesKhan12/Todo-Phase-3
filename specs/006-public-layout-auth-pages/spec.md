# Feature Specification: Public Layout & Auth Pages

**Feature Branch**: `006-public-layout-auth-pages`
**Created**: 2026-02-11
**Status**: Draft
**Input**: User description: "Create public layout structure, protected dashboard layout, landing page sections, separate sign in and sign up pages, and route protection logic"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Landing Page for New Visitors (Priority: P1)

A first-time visitor arrives at the application root URL and sees a professional landing page that explains what the application does, its key features, and clear calls-to-action to sign in or sign up. The landing page uses a public layout with a navbar that shows Sign In and Sign Up buttons.

**Why this priority**: The landing page is the first impression for all unauthenticated users and the entry point to the entire application. Without it, there is no way to discover or access the product.

**Independent Test**: Navigate to the root URL while logged out. Verify the landing page displays hero section, feature highlights, and call-to-action buttons. Verify the navbar shows Sign In and Sign Up links.

**Acceptance Scenarios**:

1. **Given** a visitor is not authenticated, **When** they navigate to the root URL, **Then** they see a landing page with a hero section, feature descriptions, and call-to-action buttons for Sign In and Sign Up.
2. **Given** a visitor is not authenticated, **When** they view the navbar, **Then** they see Sign In and Sign Up navigation links (not dashboard or profile links).
3. **Given** a visitor is on the landing page, **When** they view it on a mobile device, **Then** the layout is responsive with a mobile-friendly navbar (hamburger menu or equivalent).

---

### User Story 2 - Separate Sign In and Sign Up Pages (Priority: P1)

A visitor can navigate to a dedicated Sign In page or a dedicated Sign Up page. Each page has its own URL, its own form, and clear navigation between the two (e.g., "Don't have an account? Sign Up" link on the Sign In page). Both pages use the public layout without dashboard navigation.

**Why this priority**: Authentication is the gateway to all protected functionality. Separate dedicated pages (vs. modals) provide better UX, bookmarkable URLs, and simpler routing.

**Independent Test**: Navigate to the Sign In page URL, verify the sign-in form renders. Navigate to the Sign Up page URL, verify the sign-up form renders. Verify cross-links between the two pages work correctly.

**Acceptance Scenarios**:

1. **Given** a visitor is not authenticated, **When** they navigate to the Sign In page, **Then** they see a sign-in form with email and password fields and a submit button.
2. **Given** a visitor is not authenticated, **When** they navigate to the Sign Up page, **Then** they see a sign-up form with name, email, password fields and a submit button.
3. **Given** a visitor is on the Sign In page, **When** they click the "Sign Up" link, **Then** they are navigated to the Sign Up page.
4. **Given** a visitor is on the Sign Up page, **When** they click the "Sign In" link, **Then** they are navigated to the Sign In page.
5. **Given** a visitor submits valid credentials on the Sign In page, **When** authentication succeeds, **Then** they are redirected to the dashboard.
6. **Given** a visitor submits valid registration details on the Sign Up page, **When** registration succeeds, **Then** they are redirected to the dashboard.

---

### User Story 3 - Protected Dashboard Layout (Priority: P1)

An authenticated user sees a different layout when they are on the dashboard or other protected pages. The dashboard layout includes a navigation bar with links to Dashboard, Chat, and a logout option. This layout is distinct from the public layout used by the landing page and auth pages.

**Why this priority**: Authenticated users need a consistent, separated experience from the public-facing pages. The dashboard layout is the container for all protected functionality.

**Independent Test**: Sign in, verify the dashboard page loads with its own layout, navbar shows Dashboard, Chat, and Logout links. Verify the public layout navbar (Sign In / Sign Up) is not visible.

**Acceptance Scenarios**:

1. **Given** a user is authenticated, **When** they navigate to the dashboard, **Then** they see a dashboard-specific navbar with links to Dashboard, Chat, and a Logout action.
2. **Given** a user is authenticated, **When** they view the dashboard navbar, **Then** the Sign In and Sign Up buttons are not visible.
3. **Given** a user is authenticated, **When** they click Logout, **Then** they are signed out and redirected to the landing page.

---

### User Story 4 - Route Protection and Redirects (Priority: P2)

Unauthenticated users who try to access protected routes (dashboard, chat) are redirected to the Sign In page. Authenticated users who try to access auth routes (sign in, sign up) are redirected to the dashboard. This ensures users always land on the appropriate page for their authentication state.

**Why this priority**: Route protection is essential for security and UX, but it builds on top of the layouts and pages from US1-US3.

**Independent Test**: While logged out, navigate to the dashboard URL and verify redirect to Sign In. While logged in, navigate to the Sign In URL and verify redirect to Dashboard.

**Acceptance Scenarios**:

1. **Given** a user is not authenticated, **When** they navigate to a protected route (e.g., /dashboard, /chat), **Then** they are redirected to the Sign In page.
2. **Given** a user is authenticated, **When** they navigate to an auth route (e.g., /signin, /signup), **Then** they are redirected to the dashboard.
3. **Given** a user is authenticated, **When** they navigate to the root URL, **Then** they are redirected to the dashboard.
4. **Given** a user clicks Logout on the dashboard, **When** the logout completes, **Then** they are redirected to the landing page and protected routes are no longer accessible.

---

### Edge Cases

- What happens when a user's session expires while on a protected page? The user is redirected to the Sign In page on the next navigation or API call.
- What happens when a user navigates to a non-existent route? A 404 page is shown using the public layout.
- What happens when authentication state is loading? A loading indicator is shown, preventing flash of wrong layout.
- What happens when a user bookmarks /signin and returns after being authenticated? They are redirected to the dashboard.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST provide a public layout used by the landing page, sign-in page, sign-up page, and other unauthenticated routes.
- **FR-002**: The application MUST provide a protected dashboard layout used by the dashboard, chat, and other authenticated routes.
- **FR-003**: The public layout navbar MUST display Sign In and Sign Up navigation links when the user is not authenticated.
- **FR-004**: The dashboard layout navbar MUST display Dashboard, Chat, and Logout links when the user is authenticated.
- **FR-005**: The landing page MUST include a hero section with a headline, description, and call-to-action buttons.
- **FR-006**: The landing page MUST include a features section highlighting key capabilities of the application.
- **FR-007**: The application MUST provide a dedicated Sign In page at a distinct URL with email and password fields.
- **FR-008**: The application MUST provide a dedicated Sign Up page at a distinct URL with name, email, and password fields.
- **FR-009**: The Sign In page MUST include a link to navigate to the Sign Up page, and vice versa.
- **FR-010**: Successful sign-in MUST redirect the user to the dashboard.
- **FR-011**: Successful sign-up MUST redirect the user to the dashboard.
- **FR-012**: Unauthenticated users attempting to access protected routes MUST be redirected to the Sign In page.
- **FR-013**: Authenticated users attempting to access auth routes (sign-in, sign-up) MUST be redirected to the dashboard.
- **FR-014**: Authenticated users navigating to the root URL MUST be redirected to the dashboard.
- **FR-015**: The Logout action MUST clear the user session and redirect to the landing page.
- **FR-016**: All layouts and pages MUST be responsive, functioning correctly on mobile (320px+), tablet (768px+), and desktop (1024px+) screen widths.
- **FR-017**: A loading state MUST be shown while authentication status is being determined, preventing layout flash.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Unauthenticated visitors see the landing page within 2 seconds of navigating to the root URL.
- **SC-002**: 100% of protected routes redirect unauthenticated users to the sign-in page.
- **SC-003**: 100% of auth routes redirect authenticated users to the dashboard.
- **SC-004**: Users can complete the sign-in flow (landing page to dashboard) in under 30 seconds.
- **SC-005**: Users can complete the sign-up flow (landing page to dashboard) in under 60 seconds.
- **SC-006**: All pages render correctly on viewports from 320px to 1920px wide without horizontal scrolling or layout breakage.
- **SC-007**: No flash of incorrect layout occurs during authentication state transitions (loading state shown instead).

## Assumptions

- The existing authentication system (Better Auth) and AuthContext are already functional and will be reused.
- The existing `/login` page combines sign-in and sign-up in a single form; this feature separates them into dedicated pages.
- The dashboard page and chat page already exist and will be wrapped in the new protected layout.
- The public layout does not include a sidebar; navigation is via a top navbar only.
- The landing page content is informational (no dynamic data from the backend).

## Dependencies

- Existing `AuthContext` and `useAuth()` hook for authentication state.
- Existing `ProtectedRoute` component (to be updated/replaced by layout-level route protection).
- Existing dashboard and chat pages.
