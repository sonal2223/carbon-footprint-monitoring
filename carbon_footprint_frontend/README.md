# CarbonTrack - Carbon Footprint Monitoring System

CarbonTrack is a web-based Carbon Footprint Monitoring System developed as part of the Infosys Virtual Internship 7.0 project.

## Member 1 Module

This module contains the Landing Page and User Registration frontend.

## Features

- Professional Landing Page
- Responsive User Interface
- React Router Navigation
- Multi-Step User Registration
- Personal Details Collection
- Address Details Collection
- Government ID Selection
- Government ID Document Upload
- Client-Side Form Validation
- File Type and File Size Validation
- Previous and Next Navigation
- Registration Success Screen

## Registration Flow

Personal Details
→ Address Details
→ Government ID Details
→ Document Upload
→ Registration Submission

## Technologies Used

- React
- JavaScript
- HTML
- CSS
- Vite
- React Router

## Run the Project

Install dependencies:

npm install

Start the development server:

npm run dev

The frontend will run at:

http://localhost:5173

## Backend Integration

The frontend is prepared for integration with the Spring Boot backend.

Create a `.env` file with:

VITE_API_BASE_URL=http://localhost:8080

The exact registration API endpoint and request structure must match the Spring Boot backend implementation.

## Registration Data

The registration frontend collects (matches Milestone 1 PRD exactly):

### Personal Details

- First Name
- Middle Name
- Last Name
- Age
- Gender
- Date of Birth
- Mobile Number
- Alternate Contact Number
- Email
- Password

### Address Details

- House/Flat Number
- Street
- Area
- Landmark
- City
- State
- Country
- PIN Code

### Government ID Details

- Government ID Type (Aadhaar / PAN / Passport / Driving Licence / Voter ID)
- Government ID Document (JPG, JPEG, PNG or PDF, max 5MB)

## Team Integration

This frontend is wired against a matching Spring Boot backend delivered
alongside it (`backend/`) — endpoint paths, field names, and response
shapes already line up 1:1, so no further coordination is needed:

- `POST /api/auth/register` — multipart, field names above
- `POST /api/auth/login`, `POST /api/auth/reset-password`
- `GET /api/admin/dashboard/stats`, `GET /api/admin/users[/status/:status]`
- `PUT /api/admin/users/:id/approve`, `PUT /api/admin/users/:id/reject`
## Milestone 2 — Admin Master Management & Carbon Emission Calculation

This build adds the full frontend for Milestone 2 on top of the completed
Milestone 1 auth/admin/user-approval flow. New areas:

### Admin — Master Data (`/admin/categories`, `/admin/activity-types`, `/admin/emission-factors`)

- **Category Management** — add / edit / delete / activate-deactivate,
  matches the `category_*` table (name, code, description, icon, color,
  display order, status, remarks).
- **Activity Type Management** — scoped to a category, with unit,
  min/max/default quantity, icon, status.
- **Emission Factor Management** — one or more factors per activity type,
  with source (IPCC / EPA / DEFRA / custom), source version, and an
  effective date range.

### User — Activity Logging (`/user/dashboard`, `/user/log-activity`, `/user/history`, `/user/profile`)

Regular users now land in their own area after login (previously they were
sent to the public marketing homepage — `LoginPage.jsx` and
`ResetPasswordPage.jsx` were updated to send non-admins to
`/user/dashboard`, and a new `ProtectedRoute` (non-admin) branch was added
in `App.jsx`).

- **Dashboard** — total / this-month emissions, activity count, and a
  bar + pie chart breakdown by category (recharts, same library already
  used on the admin dashboard).
- **Log Activity** — category → activity type → quantity → date → notes,
  with a live "estimated emission" preview (quantity × emission factor)
  before saving, and client-side min/max quantity validation.
- **Activity History** — filter by category and date range, edit
  (quantity/date/notes) or delete any entry.
- **Profile** — read-only account summary.

### New REST endpoints this frontend expects from the backend

```
GET    /api/categories                                 (any logged-in role)
POST   /api/admin/categories
PUT    /api/admin/categories/:id
PUT    /api/admin/categories/:id/status                 (toggle active/inactive)
DELETE /api/admin/categories/:id

GET    /api/activity-types[?categoryId=]                (any logged-in role)
POST   /api/admin/activity-types
PUT    /api/admin/activity-types/:id
DELETE /api/admin/activity-types/:id

GET    /api/admin/emission-factors[?activityTypeId=]
POST   /api/admin/emission-factors
PUT    /api/admin/emission-factors/:id
DELETE /api/admin/emission-factors/:id

GET    /api/activity-types/:id/emission-preview?quantity=   (live calc preview)

GET    /api/user/activities[?categoryId=&from=&to=]
POST   /api/user/activities
PUT    /api/user/activities/:id
DELETE /api/user/activities/:id
GET    /api/user/activities/summary                     (totalEmission, monthEmission,
                                                           totalActivities, byCategory[])
```

All calls reuse the existing `authHeaders()` bearer-token pattern from
`src/services/api.js`. Response envelope is the same as Milestone 1
(`{ data: ... }` or a bare JSON body — `parseResponse` handles both).

## Final Milestone 2 change checklist

### Implemented in this frontend build

- Date of birth validation is enforced against the entered age. Future dates and ages outside 13–120 are rejected.
- Admin Users includes search by name, email, or ID, status filtering, and pagination.
- Admin user actions are kept minimal: All = View; Pending = View + Approve + Reject; Approved/Rejected = View + Delete.
- Category selection on the user Log Activity page is card-based instead of a category dropdown.
- Admin dashboard includes bar and pie charts.
- Category/activity management includes search, filters, pagination, and category-card based activity management.

### Requires the Spring Boot backend

The uploaded project is frontend-only, so these two requirements cannot be completed by changing React files alone:

1. After an admin approves a user, the backend must generate/send the temporary password to the registered email address.
2. The temporary password must not be printed to the backend console/logs. Remove any `System.out.println`, logger statement, or debug response that exposes the temporary password, while still sending it through the email service.

The frontend approval call is already wired to `PUT /api/admin/users/:id/approve` and displays a confirmation that the approval email was sent. The actual email delivery and secure password handling must be implemented in the Spring Boot approval service/controller.

## Google Sign-In

The login page uses Google Identity Services and sends the verified ID token to the existing CarbonTrack `/api/auth/google` endpoint. Before running the frontend, create/configure a Google OAuth 2.0 Web Client ID and set it in the frontend environment:

```env
VITE_GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
```

For local development, add `http://localhost:5173` as an authorized JavaScript origin in the Google Cloud OAuth client. The backend must use the same client ID through `GOOGLE_CLIENT_ID` (or `app.google.client-id` in `application.properties`).

## Latest UI / persistence improvements

- User Articles now has a dedicated CarbonTrack Resources header while keeping the existing article library and pagination.
- Admin Category, Activity Type and Emission Factor forms use server-normalized save payloads and refresh from the API after every successful save.
- Emission Factor Effective From/To values remain date-only (`YYYY-MM-DD`) end-to-end to avoid timezone shifts.
- Logout on both member and admin workspaces now uses an accessible confirmation dialog with Cancel / Yes, log out actions and Escape support.
- Google sign-in uses the official Google Identity Services rendered button. Set `VITE_GOOGLE_CLIENT_ID` to the same OAuth Web Client ID configured on the backend.
