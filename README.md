# IPL Cricket League — Full-Stack Next.js App

**CS4032 Web Programming — Semester Project** · BS Cyber Security · Fall 2026
**Group 33 (BCY-5B)** · Topic 39: Cricket league dashboard

| Member | Roll number | Main area |
|---|---|---|
| Sameer Ahmed | 24I-2047 | Database (Prisma + MongoDB), public pages, matches admin, AI chatbot |
| Affaf Shahid | 24I-2009 | API Route Handlers, validation, players admin, Team Manager role |
| Muhammad Subhan (leader) | 24I-2082 | Auth (login/register/logout, GitHub), proxy, fan dashboard, admin dashboard, deployment |

Our Assignment 3 frontend (IPL dashboard) turned into a full-stack app. The mock data in `data/*.ts` is
now stored in **MongoDB** through **Prisma**, forms really save, and there are public, logged-in, manager
and admin areas.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 · MongoDB Atlas ·
Auth.js v5 (Credentials + GitHub) · bcryptjs · Zod · Vercel AI SDK (Gemini)

## Links

- **Git repository:** https://github.com/Denarzai/cricket-league
- **Live deployment (Vercel):** https://cricket-league-tau.vercel.app/
- **Video demo:** _add the Google Drive link here_ (sharing: "Anyone with the link, Viewer")

## Roles

| Role | Can do |
|---|---|
| **Guest** (logged out) | Browse teams, players, fixtures, points table; build a Fantasy XI (cannot save); use the AI assistant |
| **USER** (Fan) | Everything above + book tickets, view and cancel **own** bookings, save and delete **own** Fantasy XIs |
| **MANAGER** (Team Manager, bonus 3rd role) | Edit **only their own team's** details and its players' stats, see ticket sales for their team's matches |
| **ADMIN** | Admin dashboard: add/edit/delete players, add matches and enter results, see and change **all** bookings, change user roles |

## Test logins (created by the seed)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@test.com` | `Admin@123` |
| Team Manager (Mumbai Indians) | `manager@test.com` | `Manager@123` |
| Fan | `user@test.com` | `User@123` |
| Second fan (for the ownership test) | `user2@test.com` | `User@123` |

## Setup

You need Node.js 20+ and a MongoDB database. Prisma needs MongoDB to run as a **replica set**, so use a
free **MongoDB Atlas** cluster (Atlas is always a replica set).

```bash
npm install                    # also runs "prisma generate"
cp .env.example .env           # then fill in DATABASE_URL and AUTH_SECRET (npx auth secret)
npx prisma db push             # creates the collections + unique indexes (MongoDB's "migrate", see below)
npx prisma db seed             # 4 users, 10 teams, 40 players, 20 matches, 4 bookings, 2 fantasy teams
npm run dev                    # http://localhost:3000
```

Optional: `npx prisma studio` opens the database in the browser (passwords are bcrypt hashes).

> **Why `db push` and not `prisma migrate dev`?** Prisma Migrate does not support MongoDB (MongoDB has no
> fixed tables to migrate). For MongoDB, `prisma db push` applies `schema.prisma` and creates the unique
> indexes. See `prisma/migrations/README.md`.

### Environment variables (`.env.example`)

| Variable | Needed for |
|---|---|
| `DATABASE_URL` | MongoDB Atlas connection string, including the database name |
| `AUTH_SECRET` | Signs/encrypts the session cookie |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub login (bonus). If empty, the GitHub button is hidden |
| `GOOGLE_GENERATIVE_AI_API_KEY`, `AI_MODEL` | AI assistant (bonus). If empty, `/api/chat` answers 503 |

## Pages (routes)

| Route | Access | What it is |
|---|---|---|
| `/` | Public | Home: next match, stats, caps race, top of table |
| `/teams`, `/teams/[id]` | Public | Teams and one team (squad, matches, position) |
| `/players`, `/players/[id]` | Public | Players with search/filter/sort, player profile |
| `/fixtures` | Public | Upcoming matches and results |
| `/points-table` | Public | Table worked out from completed matches |
| `/fantasy` | Public (saving needs login) | Fantasy XI builder |
| `/tickets` | Public page, form needs login | Ticket booking |
| `/about` | Public | About the project |
| `/login`, `/register` | Logged-out only (logged-in users are sent to their dashboard) | Auth pages |
| `/dashboard` | **Login** | My bookings, my Fantasy XIs |
| `/dashboard/bookings/[id]` | **Login + owner** (or admin) | One booking, cancel button |
| `/manager` | **MANAGER** | My team, squad stats, ticket sales |
| `/admin` | **ADMIN** | Overview |
| `/admin/bookings` | **ADMIN** | All bookings, change status |
| `/admin/players`, `/admin/players/[id]` | **ADMIN** | Add, edit, delete players |
| `/admin/matches` | **ADMIN** | Add fixtures, enter results, delete |
| `/admin/users` | **ADMIN** | Change roles, assign a team to a manager |
| `/403` | Public | Shown when your role is not allowed |

## API endpoints (Route Handlers in `app/api`)

All errors use one JSON shape: `{ "error": "Player not found" }` (validation errors add `"details": { field: message }`).
Status codes: 200 OK, 201 Created, 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 email taken, 500 server error, 503 AI not configured.
A Postman collection is in **`docs/postman_collection.json`**.

| Method | Path | Auth | Role | Request body | Response |
|---|---|---|---|---|---|
| GET | `/api/players?q=&team=&role=&sort=&page=&limit=` | No | — | — | `{ data: Player[], pagination: { page, limit, total, totalPages } }` |
| POST | `/api/players` | Yes | ADMIN | `{ name, teamId, role, age, battingStyle, bowlingStyle, matches, runs, highScore, average, strikeRate, wickets, economy, credits }` | `201 { data: Player }` |
| GET | `/api/players/[id]` (id or slug) | No | — | — | `{ data: Player + team }` |
| PATCH | `/api/players/[id]` | Yes | ADMIN (any field) / MANAGER (stats of own team only) | any subset of the player fields | `{ data: Player }` |
| DELETE | `/api/players/[id]` | Yes | ADMIN | — | `{ message }` |
| GET | `/api/bookings?status=` | Yes | USER: own · ADMIN: all | — | `{ data: Booking[] }` |
| POST | `/api/bookings` | Yes | any logged-in | `{ fullName, email, phone, matchId, stand, quantity }` | `201 { data: Booking }` (total worked out on the server) |
| GET | `/api/bookings/[id]` | Yes | owner or ADMIN (others get 404) | — | `{ data: Booking }` |
| PATCH | `/api/bookings/[id]` | Yes | owner may cancel · ADMIN may set any status | `{ status: "CANCELLED" \| "CONFIRMED" }` | `{ data: Booking }` |
| DELETE | `/api/bookings/[id]` | Yes | owner or ADMIN | — | `{ message }` |
| GET | `/api/teams` | No | — | — | `{ data: Team[] }` |
| GET | `/api/matches?status=` | No | — | — | `{ data: Match[] }` |
| POST | `/api/register` | No | — | `{ name, email, password, confirmPassword }` | `201 { data: User }` (no password) |
| POST | `/api/chat` | No | — | `{ messages: UIMessage[] }` | streamed AI answer |
| GET/POST | `/api/auth/*` | — | — | handled by Auth.js | sign in, callback, session, sign out |

## How security works (short version)

1. **`proxy.ts`** (Next 16's middleware) runs first on `/dashboard/*`, `/admin/*`, `/manager/*`, `/login`, `/register`:
   logged-out → `/login?callbackUrl=...`; logged-in on `/login` → own dashboard; wrong role → `/403`.
2. **Every page, Server Action and Route Handler checks again** on the server (`requireRole`, `getCurrentUser`, `apiAuth`),
   reading the role **from the database**, not from the browser.
3. **Ownership:** queries include `userId: user.id` (bookings, fantasy teams) or compare `player.teamId` with
   `user.managedTeamId` (managers). Changing an id in the URL shows 404.
4. **Passwords** are hashed with bcrypt (10 rounds). API responses use Prisma `select`/`omit` so hashes never leave the server.
5. **All input** is validated with Zod on the server (`lib/validations.ts`). Prices and fantasy credits are recalculated on the server.
6. **Secrets** live in `.env` (git-ignored). Errors show friendly `error.tsx` pages, never stack traces.

## Project structure

```
proxy.ts                 first auth check (redirects)
auth.ts / auth.config.ts Auth.js setup (Credentials + GitHub, JWT session)
prisma/                  schema.prisma, seed.ts, seed-data/ (old A3 mock data), migrations/README.md
lib/                     prisma.ts (one shared client), session.ts, api.ts, validations.ts, queries.ts, ...
app/api/                 Route Handlers (REST API)
app/actions/             Server Actions ("use server")
app/                     pages, loading.tsx, error.tsx
components/              UI components (forms/ = shared form parts)
docs/                    erd.png, postman_collection.json
```

## Work division and contribution

The work was split so each member owns one layer end to end and can explain it in the viva.
Each member committed their own files from their own GitHub account.

| Member | Files they built | What they explain in the video |
|---|---|---|
| **Sameer Ahmed** (24I-2047) — *Database and public data* | `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/seed-data/*`, `prisma/migrations/README.md`, `lib/prisma.ts`, `lib/queries.ts`, `lib/labels.ts`, `lib/utils.ts`, `types/index.ts`, `docs/erd.png`; public pages reading MongoDB (`app/page.tsx`, `app/teams/**`, `app/fixtures`, `app/points-table`, `app/about`, `app/layout.tsx`); `Navbar`, `MatchCard`, `PointsTable`, `TeamCard`, `CapRace`, `TeamStripe`; every `loading.tsx` / `error.tsx`, `app/global-error.tsx`, `ErrorView`; matches admin (`app/admin/matches`, `app/actions/matches.ts`); AI chatbot (`app/api/chat`, `lib/ai-context.ts`, `ChatWidget`) | The Prisma schema and relations (1-to-many, many-to-many), the seed, the shared Prisma client, a Server Component reading the DB, the AI chatbot, Prisma Studio |
| **Affaf Shahid** (24I-2009) — *API, validation and the Team Manager role* | `lib/validations.ts`, `lib/api.ts`, `lib/bookings.ts`, `lib/users.ts`; Route Handlers `app/api/players/**`, `app/api/bookings/**`, `app/api/teams`, `app/api/matches`, `app/api/register`; `docs/postman_collection.json`; players pages (`app/players/**`, `PlayersExplorer`, `PlayerCard`, `Badge`); Team Manager role (`app/manager`, `app/actions/manager.ts`); players admin (`app/admin/players/**`, `app/actions/players.ts`, `PlayerFormFields`, `public/players/default.svg`) | One Route Handler (players CRUD with status codes), Zod validation, the error shape, Postman tests (401/403/404), the manager ownership check |
| **Muhammad Subhan** (24I-2082) — *Auth, authorisation, fan features and admin* | `auth.ts`, `auth.config.ts`, `proxy.ts`, `lib/session.ts`, `lib/roles.ts`, `lib/form.ts`, `types/next-auth.d.ts`, `app/api/auth/[...nextauth]`; `app/actions/auth.ts`, `/login`, `/register`, `LoginForm`, `RegisterForm`, `GitHubButton`, `AuthCard`, `components/forms/*`; `app/actions/bookings.ts`, `app/actions/fantasy.ts`, `/tickets` + `TicketForm`, `/fantasy` + `FantasyTeamBuilder`; `/dashboard/**`, `BookingCard`, `CancelBookingButton`; `/admin`, `/admin/bookings`, `/admin/users`, `app/actions/admin.ts`, `AdminNav`, `/403`; `package.json`, `.env.example`, README, Vercel deployment | The auth config, `proxy.ts`, one Server Action (book tickets), login/logout flow, ownership check on bookings, deployment |

## AI tools used

- **Claude (Anthropic)** — helped plan the database schema and API, write parts of the code and comments,
  generate the ERD image and the Postman collection, and check the app against the assignment checklist.
- **Google Gemini** (through the Vercel AI SDK) — powers the in-app AI assistant (bonus feature).

Every member has gone through the code they present and can explain each line.

## Bonus features

- **Third role** (Team Manager) with its own page `/manager` and its own permissions (+2)
- **GitHub OAuth login** (+3) — needs `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`
- **AI assistant** with the Vercel AI SDK that answers from our live database (+3) — needs a Gemini key
- **Deployed on Vercel** with MongoDB Atlas (+3)
