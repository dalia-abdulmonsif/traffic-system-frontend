# Traffic Management System – Frontend

A React.js dashboard for managing task assignments, team capacity, and cross-office visibility across all production teams.

## Features

- **Dashboard** – Stats cards, capacity bar chart, task distribution pie chart, and daily load area chart
- **Team Capacity** – Per-member unit tracking with color-coded capacity bars and auto-routing
- **Fixed Tasks** – Weekly Mon–Fri grid of daily recurring tasks
- **Floating Tasks** – Filterable table with add-task modal and auto-routing by unit availability
- **Cross-City View** – All-office capacity overview with overflow routing suggestions

## Tech Stack

- [Vite](https://vitejs.dev/) + [React 19](https://react.dev/) + TypeScript
- [Recharts](https://recharts.org/) for data visualization
- [React Router v7](https://reactrouter.com/) for navigation
- [Axios](https://axios-http.com/) for API calls
- Nginx for production serving (Docker)

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and configure
cp .env.example .env
# Edit VITE_API_BASE_URL to point to your backend

# 3. Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

> **Demo mode**: If the backend API is unreachable, the app automatically falls back to built-in mock data and shows a yellow banner.

### Build for Production

```bash
npm run build
npm run preview   # preview the production build locally
```

## Docker

### Production (with backend)

```bash
# Start both frontend (port 80) and backend (port 8000)
VITE_API_BASE_URL=http://backend:8000/api docker-compose up --build
```

### Development (hot reload)

```bash
docker-compose -f docker-compose.dev.yml up --build
# App available at http://localhost:5173
```

### Frontend only

```bash
docker build \
  --build-arg VITE_API_BASE_URL=http://your-backend/api \
  -t traffic-system-frontend .
docker run -p 80:80 traffic-system-frontend
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Backend REST API base URL |

## Backend API

This frontend connects to the [traffic-system](https://github.com/dalia-abdulmonsif/traffic-system) backend. Expected endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/team-members` | List team members |
| GET | `/api/tasks` | List tasks (supports `?type=`, `?office=`, `?status=`) |
| GET | `/api/offices` | List offices |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/capacity` | Capacity by office |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| POST | `/api/tasks/:id/auto-route` | Auto-route a task |

## Unit System

| Task Category | Units | Duration |
|---|---|---|
| Storyboard creation | 1 | 30 min |
| Client amendment | 1 per round | 30 min |
| Reel edit (60 sec) | 2–4 | 1–2 hrs |
| Takeover coverage | 8 | 4 hrs |

1 unit = 30 minutes
