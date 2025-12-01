const express = require('express');
const cors = require('cors');
const accelerometerRoutes = require('./routes/accelerometerRoutes');

const app = express();

app.use(cors({
	origin: (origin, callback) => {
		const allowedOrigins = process.env.CLIENT_ORIGIN
			? process.env.CLIENT_ORIGIN.split(',').map((url) => url.trim())
			: ['http://localhost:5173'];
		if (!origin || allowedOrigins.includes(origin)) {
			return callback(null, true);
		}
		return callback(new Error('Not allowed by CORS'));
	},
	credentials: true
}));

app.use(express.json());

app.get('/health', (_req, res) => {
	res.json({ status: 'ok', service: 'SensorSim backend' });
});

app.use('/api/accelerometer', accelerometerRoutes);

module.exports = app;
