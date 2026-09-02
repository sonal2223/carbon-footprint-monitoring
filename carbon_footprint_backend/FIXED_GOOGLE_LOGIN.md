CarbonTrack backend Google Sign-In fix

Changes:
- /api/auth/google/redirect is public for Google redirect-mode sign-in.
- POST form credential is verified with the existing Google Identity Services validation.
- Successful login redirects to frontend /login using URL fragment data.
- Google Accounts origin is accepted for the redirect POST to avoid Invalid CORS request.
- Direct GET to the redirect URL safely returns to the login page instead of Invalid CORS request.

Google Cloud:
Authorized redirect URI:
http://localhost:8080/api/auth/google/redirect

Keep your existing uploads/ and database configuration when replacing this source package.
