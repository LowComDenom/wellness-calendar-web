# Wellness Calendar — Web Client

**This repository contains the browser-based frontend (React SPA)** for Wellness Calendar. It handles the interactive calendar interface, daily note sidebar, structured wellness forms (`NUTRITION`, `FITNESS`, `HYDRATION`), and client-side authentication flows.

All data persistence, user accounts, and API endpoints live in the separate **Backend API** repository.

| Component | Repository | Purpose |
| --- | --- | --- |
| **Web Client** *(this repo)* | [LowComDenom/wellness-calendar-web](https://github.com/LowComDenom/wellness-calendar-web) | React single-page web application |
| **Backend API** | [LowComDenom/wellness-calendar](https://github.com/LowComDenom/wellness-calendar) | Express REST API, JWT auth, PostgreSQL schema |

![Landing view](/screenshots/0-2_landing.png)

![Calendar view](/screenshots/0-2_calendar.png)

## How to Run

### Prerequisites

- Node.js
- pnpm
- A running instance of the [Wellness Calendar Backend API](https://github.com/LowComDenom/wellness-calendar) (local or deployed)

### Local Setup

1. Run `pnpm install` in the project root.
2. Create a `.env` file with:
   ```env
   VITE_API=/api
   ```
   By default, Vite proxies `/api` to `http://localhost:3000` (configured in `vite.config.js`). To target a deployed backend directly, set `VITE_API` to that server's base URL.
3. Run `pnpm run dev` to start the Vite development server.

### Scripts

- `pnpm run dev` — Start local dev server with HMR
- `pnpm run build` — Build production bundle into `dist/`
- `pnpm run preview` — Preview the production build locally
- `pnpm run lint` — Run ESLint across the project

## Major Release Checklist

### The MVP

- [x] Calendar UI
- [x] User login
- [x] Add, edit, and delete multiple notes per day
- [x] Visually appealing UI

### 1.0: More Core Features

- [x] Timeline view
- [ ] Goals
- [ ] Stats and charts
- [x] Search
- [ ] Pinned notes

### 2.0: Customization and Convenience

- [ ] Theming
- [ ] User-generated note templates
- [ ] User feedback derived from stats
- [ ] OAuth
- [ ] LLM integrations for smarter feedback

## Core Dependencies

- React
- React Router
- Vite
- Tailwind CSS

## Architecture

| Folder | Content |
| --- | --- |
| `src/context` | Client authentication (`Account`) and notes data/CRUD (`UserData`) providers |
| `src/utils` | API base URL configuration (`VITE_API`) |
| `src/screen` | Top-level route views (`Landing`) |
| `src/screen/layout` | Shared page layout, navigation bar, footer, and 404 screen |
| `src/screen/user` | Sign-in and account registration forms |
| `src/screen/calendar` | Year navigation, monthly calendar grids, and day preview tiles |
| `src/screen/Timeline` | Note navigation from top-to-bottom chronologically |
| `src/screen/side-bar` | Date sidebar and daily note list |
| `src/screen/notes` | Note preview cards and structured create/edit/delete note form |
