# CarbonTrack — Additional Features Implementation

Milestone 3 is integrated into the existing CarbonTrack backend packages. There is intentionally no separate `milestone3` package/folder.

## Feature flow

1. User logs an activity.
2. Existing emission calculation stores the emission data.
3. CarbonTrack analyses the current month's activity data.
4. The dashboard shows the top 5 highest-emission activities.
5. Configured monthly category/activity limits are checked.
6. The current goal is refreshed and progress is calculated.
7. Recommendation and alert records are generated when thresholds require attention.
8. Results are displayed in the user's dashboard.
9. Admins can manage sustainability articles and emission limits.
10. The chatbot exposes predefined public questions before login and user questions after login.

## Backend structure

- `controller/` — existing controllers + Alert, Article, EmissionLimit, FAQ/Chatbot, Goal and Recommendation controllers.
- `dto/` — existing DTOs + Milestone 3 request/response records.
- `entity/` — existing entities + Alert, Article, EmissionLimit, FAQ and Goal entities/enums.
- `repository/` — existing repositories + Alert, Article, EmissionLimit, FAQ, Goal and AdminArticle repositories.
- `service/` — existing services + Alert, Article, Chatbot, EmissionLimit, FAQ, Goal and Recommendation services.
- `config/` — existing configuration + FAQ seeding.

## Stored feature data

- Goal: `userId`, month, year, target emission, current emission, status.
- Alert: `userId`, activity/category source, emission/limit context, message, status and source key.
- Article: title, slug, summary, content, cover image, category, author, status and timestamps.
- Chatbot FAQ: question, answer, category, access type, active status and display order.

The implementation follows the supplied CarbonTrack Additional Features flow document.
