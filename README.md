# Productivity Pet 🐾 — Hackathon Full-Stack App

A productivity application where a virtual pet's mood, energy, and level react in real-time to how well you complete your tasks. 

---

## 📁 Repository Structure

```
devcrest_buildathon/
├── backend/                  # Express REST API + lowdb JSON database
│   ├── server.js             # Entry point
│   ├── src/
│   │   ├── app.js            # Express setup & CORS middleware
│   │   ├── controllers/      # Task, pet, analytics, & achievements controllers
│   │   ├── middleware/       # User auth & error handling
│   │   ├── models/           # Task validation schema
│   │   ├── routes/           # REST endpoints
│   │   └── services/         # Pet engine (XP, mood, energy, streak logic)
│   ├── .env.example
│   └── package.json
│
├── frontend/                 # Vite + React interactive UI
│   ├── src/
│   │   ├── components/       # PetDisplay, PetInteractions, TaskManager, AnalyticsView, AchievementsView, ActivityFeed
│   │   ├── services/         # taskApi.js, petApi.js (HTTP fetch services)
│   │   ├── App.jsx           # Main dashboard layout
│   │   └── index.css         # Custom modern design system & CSS animations
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Start the Backend API

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment variables (optional, defaults to port `5000`):
   ```bash
   cp .env.example .env
   ```
4. Seed demo tasks (optional):
   ```bash
   npm run seed
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   > Server running at: `http://localhost:5000` (Health Check: `GET http://localhost:5000/api/health`)

---

### 2. Start the Frontend Application

1. Open a new terminal tab and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *Contents of `frontend/.env`:*
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
4. Start the frontend Vite dev server:
   ```bash
   npm run dev
   ```
   > Frontend running at: `http://localhost:5173`

---

## 🌟 Core Features

- **Virtual Pet State & Evolution**: Pet mood (`excited`, `happy`, `neutral`, `sad`, `exhausted`, `sleeping`), energy meter, level/XP progress, and evolution stages (`egg`, `child`, `adult`, `legendary`).
- **Interactive Pet Care**: "Pet", "Feed", and "Play" buttons with +Energy & +XP boosts and 5-minute cooldown handling.
- **Task Management Integration**: Mark tasks complete to grant pet XP and restore energy. Reopen tasks or let tasks pass due date to trigger missed task penalties.
- **Milestone Achievements**: Unlocks trophies (First Steps, Habit Formed, Task Crusher, etc.) with animated toast popups.
- **Productivity Analytics**: View completion rates, current & longest daily streaks, level stats, and priority breakdowns.
- **Activity History Feed**: Chronological log of task completions, missed penalties, and pet interactions.
