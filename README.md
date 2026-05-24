# ConveyorAI — Industrial Anomaly Detection Platform

A production-ready, full-stack AI-powered conveyor belt anomaly detection web application with a Tesla-inspired industrial dashboard UI.

![ConveyorAI](https://img.shields.io/badge/AI-Vision-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![Node](https://img.shields.io/badge/Node-Express-green) ![Python](https://img.shields.io/badge/Python-Flask-yellow)

## Features

- **AI Anomaly Detection** — Upload images/videos or run live camera simulation
- **Real-time Dashboard** — Conveyor animation, live feed, confidence meters
- **Analytics** — Defect trends, production charts, severity analysis
- **Alert System** — Multi-severity alerts with toast & sound notifications
- **AI Insights** — Predictive forecasting and maintenance recommendations
- **Reports** — PDF/CSV export, activity logs
- **Authentication** — JWT with refresh tokens, role-based access (Admin/Operator)
- **Settings** — Profile, AI sensitivity, notification preferences

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Zustand, Axios |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, Multer |
| AI Service | Python Flask, OpenCV, NumPy, Pillow (simulated YOLO detection) |
| DevOps | Docker, Docker Compose |

## Project Structure

```
hackathon/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── services/
│   │   └── utils/
├── backend/           # Express REST API
│   └── src/
│       ├── controllers/
│       ├── models/
│       ├── routes/
│       ├── middleware/
│       └── services/
├── ai-service/        # Flask AI inference
│   └── inference/
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB 6+ (or Docker)
- npm

## Quick Start (Development)

### 1. Clone & Environment

```bash
cd hackathon

# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 2. Start MongoDB

```bash
# Using Docker
docker run -d -p 27017:27017 --name conveyor-mongo mongo:7

# Or use local MongoDB installation
```

### 3. AI Service (Port 8000)

```bash
cd ai-service
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py
```

### 4. Backend API (Port 5000)

```bash
cd backend
npm install
npm run seed    # Seed sample data
npm run dev
```

### 5. Frontend (Port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@conveyor.ai | admin123 |
| Operator | operator@conveyor.ai | operator123 |

## Docker Deployment

```bash
# From project root
cp .env.example .env
# Edit JWT secrets in .env

docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- AI Service: http://localhost:8000/api/health
- MongoDB: localhost:27017

Seed data after containers start:

```bash
docker exec conveyor-backend npm run seed
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection | mongodb://localhost:27017/conveyor_anomaly |
| JWT_SECRET | Access token secret | — |
| JWT_REFRESH_SECRET | Refresh token secret | — |
| AI_SERVICE_URL | Flask service URL | http://localhost:8000 |
| FRONTEND_URL | CORS origin | http://localhost:5173 |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| VITE_API_URL | Backend API base URL |

## API Documentation

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh token |
| GET | `/auth/me` | Current user (protected) |
| PUT | `/auth/password` | Update password |

### Detections

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/detections/upload` | Upload & detect (multipart) |
| POST | `/detections/live` | Live simulation |
| GET | `/detections` | List detections |
| GET | `/detections/:id` | Get detection |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Dashboard stats |
| GET | `/analytics/summary` | Full analytics bundle |
| GET | `/analytics/defect-trends` | Daily trends |
| GET | `/analytics/production` | Monthly production |
| GET | `/analytics/categories` | Defect categories |
| GET | `/analytics/accuracy` | Accuracy trends |
| GET | `/analytics/severity` | Severity analysis |

### Alerts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/alerts` | List alerts |
| GET | `/alerts/stats` | Alert statistics |
| PATCH | `/alerts/:id/resolve` | Resolve alert |

### Other

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/insights` | AI insights |
| GET | `/insights/predictions` | Predictions |
| GET | `/notifications` | Notifications |
| POST | `/reports/generate` | Generate report |
| GET | `/reports/export/csv` | Export CSV |
| PUT | `/settings/profile` | Update profile |
| PUT | `/settings/preferences` | Update settings |

### AI Service

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/predict` | Image/video prediction |
| POST | `/api/predict/live` | Live frame simulation |

## Screenshots

> Add screenshots of Dashboard, Detection, Analytics, and Landing pages after running the app.

Recommended captures:
1. Landing page hero
2. Dashboard command center
3. Detection with bounding boxes
4. Analytics charts
5. Alerts panel

## Database Schema

- **Users** — auth, roles, settings
- **DetectionLogs** — AI results, anomalies, heatmaps
- **Alerts** — severity, resolution status
- **Reports** — generated report metadata
- **ActivityLogs** — audit trail
- **AIInsights** — recommendations & predictions
- **Notifications** — user notifications

## Development Notes

- AI detection uses **simulated inference** when YOLO weights are unavailable; OpenCV edge analysis enhances realism for images.
- Live camera mode simulates frame-by-frame detection every 3 seconds.
- Token refresh is handled automatically via Axios interceptors.
- Run `npm run seed` in backend to populate demo analytics data.

## License

MIT — Built for hackathon / portfolio demonstration.
