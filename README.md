# Roamly

Roamly is a React trip planner with email and password accounts. It stores password hashes, expiring server-side sessions, and each account's trips in SQLite.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The app creates `roamly.db` in the project folder on first use. No environment file is needed for local development. To test against your Turso database instead, copy `.env.example` to `.env` and fill in `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`; `npm run dev` loads `.env` automatically. Create an account with a valid email and a password of at least 10 characters; the starter Lisbon itinerary is attached to new accounts.

## Vercel production database

Vercel functions do not provide persistent local disk storage for SQLite. For a deployed app, create a database at [Turso](https://turso.tech/) and add these environment variables in the Vercel project's **Settings → Environment Variables**:

- `TURSO_DATABASE_URL` — the database's `libsql://...` URL
- `TURSO_AUTH_TOKEN` — its auth token

Redeploy after adding them. The API creates its tables on first request. Never commit the token or put it in a `VITE_` variable. Without these values, the production API returns a database setup error; local development continues to use the ignored SQLite file.

## Build

```bash
npm run build
npm run preview
```

## What you can do

- New accounts start with a sample Lisbon weekend, with real dates from the next Friday on.
- **Explore destinations:** six sample cities (Lisbon, Paris, Kyoto, Jaipur, Goa, New York), each with nine places, local-currency prices and a suggested plan. The sample data lives in `src/destinations.ts`.
- **Plan a new trip:** pick a destination, start date, length (1–10 days) and budget, and optionally start from the suggested plan.
- **Itinerary:** day tabs use the trip's dates. Add an idea or your own stop at a chosen day and time; stops stay sorted by time. Click a stop to edit it, or remove it with ×.
- **Map:** the selected day's stops are pinned in visiting order; the arrow opens the city in Google Maps.
- **Budget:** planned cost against your budget, split by type, with a warning when you go over. Stays are priced per night for the nights left in the trip.
- **Ideas:** search, filter by type, save favourites with the heart, and see which day an idea is already planned on.
- **Copy itinerary** puts a plain-text day-by-day plan on the clipboard.

Authentication uses scrypt password hashes, opaque random sessions stored as hashes, and an HttpOnly, SameSite cookie. Sign out with the button next to your name in the sidebar. All trips are saved to the signed-in user's database row.
