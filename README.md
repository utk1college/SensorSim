# SensorSim – Synthetic Accelerometer Streaming System

SensorSim is a full-stack MERN project that simulates wearable-grade accelerometer (and optional HRV) telemetry, persists every packet to MongoDB without down-sampling, and streams the data to a modern React dashboard in real time via Socket.IO.

## Tech Stack

- **Frontend:** React + Vite, Recharts, Socket.IO client
- **Backend:** Node.js, Express, Socket.IO server, Mongoose
- **Database:** MongoDB (collection: `accelerometerData`)

## Project Structure

```
backend/   # Express + Socket.IO server
frontend/  # React dashboard
simulator/ # (optional) additional scripts provided by the workspace owner
```

## Prerequisites

- Node.js v18+
- MongoDB running locally (or a remote Atlas connection string)

## Environment Variables

Each package ships with an `.env.example`. Duplicate it to `.env` and adjust:

- `backend/.env`
  - `PORT` – Express port (defaults to 5000)
  - `MONGO_URI` – MongoDB connection string
  - `CLIENT_ORIGIN` – Comma-separated list of allowed frontend origins
  - `DEFAULT_STREAM_INTERVAL` – Default stream cadence in ms (50)
- `frontend/.env`
  - `VITE_BACKEND_URL` – Backend URL (defaults to http://localhost:5000)
  - `VITE_STREAM_INTERVAL` – Initial stream cadence before UI overrides (50)

## Install & Run

```bash
# Terminal 1 – Backend
cd backend
npm install
npm run server

# Terminal 2 – Frontend
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` for the dashboard. The frontend communicates with the backend via WebSockets for live streaming and REST for historical fetches.

## Key Features

- Synthetic accelerometer packets emitted every 50 ms (configurable per socket)
- Optional HRV fusion with UI toggle to show/hide
- Socket.IO-powered start/stop controls without page refreshes
- Every packet persisted to MongoDB collection `accelerometerData`
- Live line chart with millisecond timestamp formatting
- REST helpers (`/api/accelerometer`, `/api/accelerometer/latest`) for bootstrapping historical data

## Scripts

- `backend/npm run server` – Nodemon-powered dev server with hot reload
- `backend/npm start` – Production server start
- `frontend/npm run dev` – Vite dev server with React Fast Refresh
- `frontend/npm run build` – Production build output to `frontend/dist`
- `frontend/npm run preview` – Preview the production bundle locally

## Testing the Flow

1. Spin up MongoDB and both Node processes as described above.
2. Open the dashboard, click **Start Stream**. Observe live axis and HRV metrics update instantly.
3. Toggle HRV display or adjust the interval slider to change the backend emission cadence per socket.
4. Confirm MongoDB storing by querying the `accelerometerData` collection (e.g., `db.accelerometerData.find().limit(5)` in Mongo shell).

## Stretch Goal Notes

- HRV fusion is enabled by default; disable it from the Settings panel to focus solely on accelerometer data.
- The backend accepts `includeHrv` and `intervalMs` parameters per socket via the `stream:start` event, so multiple dashboards can stream with independent configurations simultaneously.
