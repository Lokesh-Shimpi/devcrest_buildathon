# Productivity Pet — Backend API

Express backend for the DevCrest Buildathon "Productivity Pet" project.
Storage is a single JSON file (via `lowdb`) so there's **zero setup** —
no MongoDB/Postgres install needed for the hackathon. The data layer is
isolated in `src/config/db.js` + `src/services/petRepository.js`, so
swapping to a real database later only touches those two files.

## Quick start

```bash
cd backend
npm install
cp .env.example .env
npm run seed   # optional: adds 3 demo tasks
npm run dev    # starts on http://localhost:5000
```

Health check: `GET http://localhost:5000/api/health`

## How auth works right now

There is no login flow yet. Every request is treated as one demo user
(`demo-user`) unless you send an `x-user-id` header. This means the
frontend can call the API today with zero auth code, and when the team
adds real auth later, every controller already reads `req.userId` — you
only need to update `src/middleware/currentUser.js`.

## The pet logic (the interesting part)

All of it lives in `src/services/petEngine.js`, as pure functions:

- **`onTaskCompleted(pet, task)`** — adds XP (based on priority +
  difficulty + on-time bonus), raises energy, advances the daily streak.
- **`onTaskMissed(pet)`** — drops energy, resets streak.
- **`onManualInteraction(pet, type)`** — small boost for "pet / feed / play".
- **`applyIdleDecay(pet)`** — run every time the pet is read; energy drains
  the longer the user has been inactive.
- **Mood** and **evolution stage** are always derived, never stored as
  independent truth — so they can never go stale.

`src/services/achievementEngine.js` is a data-driven list of achievements
(`ACHIEVEMENT_DEFS`) each with a `check()` function — add a new
achievement by adding one object, no other code changes.

## API Reference

All routes are prefixed with `/api`. Responses use `{ data: ... }` (and
sometimes `{ data, pet, newlyUnlocked }` when an action affects the pet).

### Tasks

| Method | Route                     | Description                                   |
|--------|---------------------------|------------------------------------------------|
| GET    | `/tasks`                  | List all tasks for the current user            |
| GET    | `/tasks/:id`              | Get one task                                   |
| POST   | `/tasks`                  | Create a task `{ title, description, priority, difficulty, dueDate }` |
| PUT    | `/tasks/:id`               | Update a task (partial body ok). Flipping `completed: false → true` triggers the pet update pipeline. |
| PATCH  | `/tasks/:id`               | Same as PUT                                     |
| DELETE | `/tasks/:id`               | Delete a task → `204 No Content`                |
| POST   | `/tasks/:id/complete`      | Dedicated "mark complete" shortcut (idempotent) |
| POST   | `/tasks/sweep-missed`      | Applies the "missed" penalty to any overdue, incomplete tasks (call this on app load / a poll interval) |

Task shape:
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "priority": "low | medium | high",
  "difficulty": "easy | medium | hard",
  "dueDate": "ISO date string | null",
  "completed": false,
  "createdAt": "ISO date string"
}
```

### Pet

| Method | Route            | Description                                    |
|--------|------------------|-------------------------------------------------|
| GET    | `/pet`           | Get current pet state (energy, mood, xp, level, streak, evolution stage) |
| POST   | `/pet/interact`  | Body `{ "type": "pet" \| "feed" \| "play" }` — small manual boost, 5-min cooldown |
| GET    | `/pet/history`   | Activity log feed (task completions, misses, interactions) — `?limit=100` |

### Analytics

| Method | Route                 | Description                                  |
|--------|-----------------------|-----------------------------------------------|
| GET    | `/analytics/summary`  | Totals, completion rate, streaks, completions by priority |

### Achievements

| Method | Route            | Description                                    |
|--------|------------------|-------------------------------------------------|
| GET    | `/achievements`  | List unlocked achievements (auto-checks for newly earned ones) |

## Wiring up the existing frontend

`src/services/taskApi.js` in the root project already expects exactly
this contract. To connect it:

1. Set `USE_MOCK = false` in `src/services/taskApi.js`.
2. Create a `.env` in the project root with:
   ```
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
3. Run the backend (`npm run dev` in `/backend`) and the frontend
   (`npm run dev` in the root) side by side.

## Project layout

```
backend/
  server.js                  entry point
  src/
    app.js                   express app + route mounting
    config/db.js             lowdb JSON-file database
    middleware/
      currentUser.js         resolves req.userId (no real auth yet)
      errorHandler.js        ApiError, asyncHandler, error middleware
    models/task.model.js      task validation/shaping
    controllers/
      tasks.controller.js     task CRUD + triggers pet updates
      pet.controller.js       pet state, interactions, analytics, achievements
    services/
      petEngine.js            pure pet state logic (xp/energy/mood/streak)
      achievementEngine.js     achievement definitions + checker
      petRepository.js         data-access glue for pet/logs/achievements
    data/
      seed.js                 optional demo data seeder
      db.json                 auto-created JSON "database" (gitignored)
```
