CarbonTrack Google Sign-In fix

1. Keep VITE_GOOGLE_CLIENT_ID in .env.
2. Start frontend with: npm run dev
3. Google Sign-In uses redirect mode and returns to /login.
4. In Google Cloud OAuth Web Client, add this Authorized redirect URI:
   http://localhost:8080/api/auth/google/redirect
5. Do not open the redirect URI manually. Start from http://localhost:5173/login.

Activity Types edit wizard:
- In Edit Activity Type, all 3 steps are clickable.
- Step 3 (Limits & status) can be opened directly.
