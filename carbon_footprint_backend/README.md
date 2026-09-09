# CarbonTrack Backend — Milestone 1

Spring Boot backend for the CarbonTrack platform: registration, admin
approval workflow, JWT-secured REST APIs. Built to plug directly into
the `frontend/` app in this delivery with **zero extra glue code** —
the endpoint paths, field names and JSON shapes match
`frontend/src/services/api.js` exactly.

## Tech stack

- Java 17, Spring Boot 3.3
- Spring Web, Spring Data JPA, Spring Security, Spring Validation, Spring Mail
- PostgreSQL
- JWT (jjwt) + BCrypt
- Layered architecture: Controller → Service → Repository → Entity, with a
  separate DTO layer and a global exception handler.

## Project layout

```
src/main/java/com/carbontrack/
  config/       SecurityConfig, AdminSeeder, WebConfig (static file serving)
  controller/   AuthController, AdminController
  service/      AuthService, AdminService, FileStorageService,
                CredentialGeneratorService, EmailService
  repository/   UserRepository, AdminRepository
  entity/       User, Address (embeddable), Admin, enums
  dto/          Request/response DTOs
  security/     JwtUtil, JwtAuthenticationFilter
  exception/    GlobalExceptionHandler + custom exceptions
```

## Run it

1. **Start PostgreSQL** (either use your own instance or the bundled compose file):
   ```bash
   docker compose up -d
   ```
   This creates database `carbontrack_db` on `localhost:5432` (user/pass: `postgres`/`postgres`),
   matching the defaults in `application.properties`.

2. **Configure `application.properties`** (already has working local defaults):
   - `spring.datasource.*` — DB connection
   - `jwt.secret` — change for production
   - `app.admin.*` — the single admin account, seeded automatically on first boot
   - `app.cors.allowed-origin` — set to your frontend URL (defaults to Vite's `http://localhost:5173`)
   - `spring.mail.*` — optional; if SMTP isn't configured, approval credentials are
     printed to the console instead of emailed, so the workflow never breaks locally

3. **Run**:
   ```bash
   mvn spring-boot:run
   ```
   The API starts on `http://localhost:8080`. Tables are created/updated automatically
   (`spring.jpa.hibernate.ddl-auto=update`) and the admin account is seeded on first run.

4. **Default admin login** (from `application.properties`):
   - username: `admin`
   - password: `Admin@123`

## API reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | none | Multipart registration form → creates a `PENDING` user |
| POST | `/api/auth/login` | none | `{ email, password }` → JWT + role (works for both admin & user) |
| POST | `/api/auth/reset-password` | none | `{ email, oldPassword, newPassword }` — mandatory first-login flow |
| GET | `/api/admin/dashboard/stats` | ROLE_ADMIN | Registered/active/pending/approved/rejected + gender counts |
| GET | `/api/admin/users` | ROLE_ADMIN | All users |
| GET | `/api/admin/users/status/{status}` | ROLE_ADMIN | `PENDING` \| `APPROVED` \| `REJECTED` \| `ACTIVE` |
| PUT | `/api/admin/users/{id}/approve` | ROLE_ADMIN | Generates username + temp password, emails the user |
| PUT | `/api/admin/users/{id}/reject` | ROLE_ADMIN | Marks rejected, no credentials issued |

Admin routes require `Authorization: Bearer <token>` from `/api/auth/login`.

## Registration fields (matches the Milestone 1 PRD exactly)

**Personal:** firstName, middleName, lastName, age, gender, dateOfBirth,
mobileNumber, alternateContactNumber, email, password

**Address:** houseNumber, street, area, landmark, city, state, country, pinCode

**Government ID:** governmentIdType (`AADHAAR` \| `PAN` \| `PASSPORT` \|
`DRIVING_LICENCE` \| `VOTER_ID`) + `document` file (JPG/JPEG/PNG/PDF, max 5MB)

No work-experience, habits, or other unrelated fields are collected, per the
requirements document.

## Workflow implemented

1. User registers → stored `PENDING`, cannot log in yet.
2. Admin reviews via `/api/admin/users/status/pending`.
3. Admin approves → username + temporary password generated, emailed to the user,
   user flagged `firstLogin = true`.
   Admin rejects → status `REJECTED`, no credentials issued, no login access.
4. User logs in with the temporary password → frontend detects `firstLogin: true`
   in the login response and should route to a reset-password screen.
5. `/api/auth/reset-password` sets the new password and flips the user to `active`.

## Testing the APIs

Import the endpoints above into Postman (per the PRD's "test every API using
Postman before frontend integration" requirement) — all endpoints return JSON
with proper HTTP status codes and a consistent error shape from
`GlobalExceptionHandler` (`400` validation, `401` auth, `404` not found, `500` fallback).

## Google Sign-In configuration

Set the same Google OAuth 2.0 Web Client ID used by the frontend:

```text
GOOGLE_CLIENT_ID=<your-google-web-client-id>
```

The `/api/auth/google` endpoint verifies the Google ID token, checks the audience and verified email, then signs in an existing approved CarbonTrack user. It does not bypass CarbonTrack registration/administrator approval.

## Admin master-data persistence

Category, activity-type and emission-factor create/update operations flush changes to PostgreSQL before returning the API response. Emission-factor validity dates are stored explicitly as SQL `date` values so edits to Effective From/To are persisted without time-zone conversion.

## Latest persistence / authentication hardening

- Emission-factor update responses now include `categoryId`, making edit forms independent of client-side inference.
- A startup schema compatibility check converts legacy `emission_factors.effective_from` and `effective_to` timestamp columns to PostgreSQL `date` columns when required.
- Google ID-token verification additionally checks the Google issuer and token lifetime while retaining the existing approved-account-only CarbonTrack flow.
