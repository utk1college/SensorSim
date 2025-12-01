const AccelerometerReading = require('../models/AccelerometerReading');

const activeStreams = new Map();
const DEFAULT_INTERVAL = Number(process.env.DEFAULT_STREAM_INTERVAL || 50);

function createSample(includeHrv = true) {
  const timestamp = Date.now();
  const wobble = Math.sin(timestamp / 300) * 0.6;
  const jitter = () => +(wobble + (Math.random() - 0.5)).toFixed(4);
  const sample = {
    timestamp,
    x: jitter(),
    y: jitter(),
    z: jitter()
  };

  if (includeHrv) {
    const baseline = 70 + Math.sin(timestamp / 1000) * 5;
    sample.hrv = +((baseline + Math.random() * 4 - 2)).toFixed(2);
  }

  return sample;
}

function stopStream(socketId) {
  const existing = activeStreams.get(socketId);
  if (existing) {
    clearInterval(existing.timer);
    activeStreams.delete(socketId);
  }
}

function startStream(socket, options = {}) {
  stopStream(socket.id);

  const intervalMs = Math.max(Number(options.intervalMs) || DEFAULT_INTERVAL, 10);
  const includeHrv = options.includeHrv !== undefined ? options.includeHrv : true;

  const timer = setInterval(() => {
    const reading = createSample(includeHrv);
    socket.emit('accelerometer:data', reading);
    AccelerometerReading.create(reading).catch((error) => {
      console.error('Failed to persist accelerometer reading', error.message);
    });
  }, intervalMs);

  activeStreams.set(socket.id, { timer, includeHrv, intervalMs });
  socket.emit('stream:status', { running: true, intervalMs, includeHrv });
}

function attachStreamHandlers(socket) {
  socket.on('stream:start', (options) => {
    startStream(socket, options);
  });

  socket.on('stream:stop', () => {
    stopStream(socket.id);
    socket.emit('stream:status', { running: false });
  });

  socket.on('disconnect', () => {
    stopStream(socket.id);
  });
}

module.exports = {
  attachStreamHandlers,
  startStream,
  stopStream
};
