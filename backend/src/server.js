require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const { attachStreamHandlers } = require('./services/streamService');

const PORT = process.env.PORT || 5000;
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((url) => url.trim())
  : ['http://localhost:5173'];

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);
  attachStreamHandlers(socket);
});

(async function bootstrap() {
  try {
    await connectDB(process.env.MONGO_URI);
    server.listen(PORT, () => {
      console.log(`🚀 SensorSim backend listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start SensorSim backend', error);
    process.exit(1);
  }
})();
