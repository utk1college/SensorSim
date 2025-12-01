# SensorSim Frontend

React + Vite dashboard that visualizes the SensorSim accelerometer stream with WebSockets and Recharts.

## Setup

```bash
cd frontend
npm install
cp .env.example .env # optional - only needed when overriding defaults
npm run dev
```

By default the app expects the backend at `http://localhost:5000`. Override by adding `VITE_BACKEND_URL` to a `.env` file.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server on port 5173. |
| `npm run build` | Builds the production bundle. |
| `npm run preview` | Serves the production build locally. |

## Environment Variables

| Name | Default | Description |
| --- | --- | --- |
| `VITE_BACKEND_URL` | `http://localhost:5000` | Address of the SensorSim backend server. |
| `VITE_STREAM_INTERVAL` | `50` | Initial interval used before the UI updates the cadence. |

## Components

- `SettingsPanel` – controls stream cadence, HRV fusion, and socket start/stop.
- `LiveChart` – renders X/Y/Z (and optional HRV) lines in real time using Recharts.
- `MetricCard` – shows the most recent axis magnitudes + HRV snapshot.
- `useSensorStream` – custom hook wrapping Socket.IO client logic and buffering readings.
