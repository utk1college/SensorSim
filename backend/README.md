# SensorSim Backend

Node.js + Express service that generates synthetic accelerometer (and optional HRV) readings, stores them in MongoDB, and streams them to connected Socket.IO clients in real time.

## Requirements

- Node.js 18+
- MongoDB 6+

## Setup

1. Install dependencies:

	 ```bash
	 cd backend
	 npm install
	 ```

2. Duplicate `.env.example` as `.env` and adjust values for your environment.

3. Start MongoDB locally or point `MONGO_URI` to a remote cluster.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run server` | Start the backend in watch mode with nodemon. |
| `npm start` | Run the production server. |

## API

- `GET /health` – quick service readiness check.
- `GET /api/accelerometer` – returns up to 300 recent readings (configure via `?limit=`).
- `GET /api/accelerometer/latest` – returns the newest reading.

## WebSocket Events

| Event | Direction | Payload | Description |
| --- | --- | --- | --- |
| `stream:start` | Client → Server | `{ intervalMs?: number, includeHrv?: boolean }` | Begins streaming synthetic readings at the provided interval (defaults to 50 ms). |
| `stream:stop` | Client → Server | `void` | Stops streaming for that socket. |
| `stream:status` | Server → Client | `{ running: boolean, intervalMs?: number, includeHrv?: boolean }` | Confirmation of the current stream status. |
| `accelerometer:data` | Server → Client | `{ timestamp, x, y, z, hrv? }` | Real-time reading; each payload is persisted to MongoDB. |

## Folder Structure

```
src/
	app.js                # Express app definition
	server.js             # HTTP + Socket.IO bootstrap
	config/db.js          # Mongo connection helper
	controllers/          # REST handlers
	models/               # Mongoose schemas
	routes/               # API routes
	services/streamService.js # Synthetic data generator + socket handlers
```

## Notes

- Multiple clients can control their own stream cadence and HRV inclusion without affecting other sockets.
- Every generated packet is stored in the `accelerometerData` collection without down-sampling.
