# Roamly

Roamly is a React trip planner with email and password accounts. It stores password hashes, expiring server-side sessions, each account's trip, and saved places in SQLite.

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

## Demo interactions

- Switch between Friday, Saturday, and Sunday to view each itinerary.
- Remove an itinerary stop and watch the budget update.
- Search suggested places, save favorites, and add a place to the selected day.
- Use the sidebar to switch between trip planning, discovery, and saved places.

Authentication uses scrypt password hashes, opaque random sessions stored as hashes, and an HttpOnly, SameSite cookie. Sign out from the profile control in the sidebar. Trip edits and saved places are persisted to the signed-in user's database row.
