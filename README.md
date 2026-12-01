# Coy Discover

A standalone, mobile-first profile discovery app built for the Coy SDE Intern take-home assignment. Swipe, like, and pass on mock profiles; mutual likes are stored as matches in SQLite.

## Application Screenshots
<img width="1920" height="1080" alt="Screenshot (16)" src="https://github.com/user-attachments/assets/7cfb360f-8715-4e66-b4df-98cb0da3baa2" />
<img width="1920" height="1080" alt="Screenshot (17)" src="https://github.com/user-attachments/assets/632e6b3b-1525-4ead-85bf-567a76057805" />
<img width="1920" height="1080" alt="Screenshot (18)" src="https://github.com/user-attachments/assets/8c739f77-8d94-4ad7-8333-226c0ffbbf8b" />





## Features

- One profile at a time with touch, drag, Like, and Pass controls
- Persistent swipe history so passed and liked profiles do not return
- Server-owned mutual matching and a private incoming-like seed
- Match celebration and a Matches page
- Responsive layout, loading/error states, and accessible controls
- 32 automatically seeded mock profiles

## Technology

- **Client:** React, Vite, JavaScript, Tailwind CSS, Framer Motion, Axios, React Router, Lucide React
- **Server:** Node.js, Express
- **Database:** SQLite through Node.js `node:sqlite`
- **Tests:** Vitest and Supertest

## Architecture

`client/` contains the UI, navigation, and API client. `server/` separates Express routes, controllers, business logic, and SQLite initialization/seeding. The backend treats the single demo user as fixed and serves only public profile columns. Incoming likes are held in a separate private table and are never included in the feed response.

## Database

- `profiles`: public profile fields and interests
- `incoming_likes`: private seeded likes of the demo user; never exposed through API responses
- `swipes`: one unique like/pass per profile
- `matches`: one unique confirmed mutual match per profile

Tables are initialized and seeded idempotently at server startup. Swipe creation and match detection run in a SQLite transaction. Passing can never create a match.

## API

The server listens on port `3001` by default.

### `GET /feed`

Returns an array of public profiles not previously swiped on. Fields are `id`, `name`, `age`, `photo`, `bio`, `city`, and `interests`. No incoming-like indicators are returned.

### `POST /swipe`

Request:

```json
{ "profileId": 1, "action": "like" }
```

Successful non-match response:

```json
{ "success": true, "matched": false }
```

Successful match response:

```json
{
  "success": true,
  "matched": true,
  "match": {
    "id": 1,
    "profile": { "id": 1, "name": "Aarav", "age": 23, "photo": "https://..." }
  }
}
```

Invalid requests return a JSON error with an appropriate 4xx status. Duplicate swipes return `409 Conflict`; unknown profile IDs return `404 Not Found`.

### `GET /matches`

Returns confirmed matches with the matched profile's public fields.

## Run locally

Requirements: Node.js 22.13+ and npm.

```sh
npm install
npm run dev
```

Vite runs at `http://localhost:5173`; the API runs at `http://localhost:3001`. The SQLite database is created at `server/data/coy-discover.sqlite` by default.

To configure the server, copy `server/.env.example` to `server/.env`. To point the client at a different API origin, set `VITE_API_URL` in `client/.env` (for example, `http://localhost:3001`).

## Tests and production build

```sh
npm test
npm run build
```

Backend tests use a fresh isolated database for each test, including a file-backed reconnect test. They do not modify the development database.

## Assumptions and decisions

- There is one fixed demo user and no authentication, as specified.
- Incoming likes are represented only in a private backend table; the server reveals mutual interest only after a like creates a match.
- Seed profile photos are hosted by Random User Generator and require an internet connection to load.
- Swipes are permanent for this demo; there is no undo or reset endpoint.
