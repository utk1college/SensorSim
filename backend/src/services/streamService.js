const AccelerometerReading = require('../models/AccelerometerReading');

const activeStreams = new Map();
const DEFAULT_INTERVAL = Number(process.env.DEFAULT_STREAM_INTERVAL || 50);

// Activity mode configurations
// Each mode defines amplitude, frequency, and HRV characteristics
const MODE_CONFIGS = {
  Resting: {
    amplitude: 0.15,      // Very small movement
    frequency: 800,       // Slow oscillation
    hrvBase: 80,          // Higher HRV = relaxed
    hrvRange: 10          // Stable variation
  },
  Walking: {
    amplitude: 0.8,       // Moderate movement
    frequency: 400,       // ~1-2 steps/second rhythm
    hrvBase: 70,          // Moderate HRV
    hrvRange: 10
  },
  Running: {
    amplitude: 1.5,       // High movement
    frequency: 200,       // Fast oscillation
    hrvBase: 55,          // Lower HRV during exercise
    hrvRange: 15          // More variable
  },
  Sleeping: {
    amplitude: 0.05,      // Minimal movement
    frequency: 2000,      // Very slow, occasional shifts
    hrvBase: 90,          // Highest HRV = deep rest
    hrvRange: 5           // Very stable
  },
  Stressed: {
    amplitude: 0.4,       // Irregular fidgeting
    frequency: 150,       // Jittery, no clear rhythm
    hrvBase: 45,          // Low HRV = stress response
    hrvRange: 15          // Chaotic variation
  }
};

/**
 * Generate a synthetic accelerometer + HRV reading based on activity mode.
 * @param {boolean} includeHrv - Whether to include HRV in the sample
 * @param {string} mode - Activity mode: Resting, Walking, Running, Sleeping, Stressed
 * @returns {object} Sample with timestamp, x, y, z, and optionally hrv
 */
function createSample(includeHrv = true, mode = 'Resting') {
  const timestamp = Date.now();
  const config = MODE_CONFIGS[mode] || MODE_CONFIGS.Resting;

  // For Stressed mode, use more random noise instead of smooth sine waves
  if (mode === 'Stressed') {
    const jitter = () => +((Math.random() - 0.5) * config.amplitude * 2).toFixed(4);
    const sample = {
      timestamp,
      x: jitter(),
      y: jitter(),
      z: jitter()
    };

    if (includeHrv) {
      // Stressed HRV: lower baseline with sharp random jumps
      sample.hrv = +(config.hrvBase + (Math.random() - 0.5) * config.hrvRange * 2).toFixed(2);
    }
    return sample;
  }

  // For other modes, use smooth sine wave patterns with mode-specific characteristics
  const wobble = Math.sin(timestamp / config.frequency) * config.amplitude;
  
  // Add slight phase shifts for each axis to create realistic 3D movement
  const xPhase = 0;
  const yPhase = Math.PI / 3;
  const zPhase = Math.PI / 2;
  
  const sample = {
    timestamp,
    x: +(Math.sin(timestamp / config.frequency + xPhase) * config.amplitude + (Math.random() - 0.5) * 0.1).toFixed(4),
    y: +(Math.sin(timestamp / config.frequency + yPhase) * config.amplitude + (Math.random() - 0.5) * 0.1).toFixed(4),
    z: +(Math.sin(timestamp / config.frequency + zPhase) * config.amplitude + (Math.random() - 0.5) * 0.1).toFixed(4)
  };

  if (includeHrv) {
    // Mode-specific HRV with smooth variation
    const hrvWobble = Math.sin(timestamp / 1000) * (config.hrvRange / 2);
    sample.hrv = +(config.hrvBase + hrvWobble + (Math.random() - 0.5) * 2).toFixed(2);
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
  const mode = options.mode || 'Resting'; // Default to Resting for backward compatibility

  const timer = setInterval(() => {
    const reading = createSample(includeHrv, mode);
    socket.emit('accelerometer:data', reading);
    AccelerometerReading.create(reading).catch((error) => {
      console.error('Failed to persist accelerometer reading', error.message);
    });
  }, intervalMs);

  activeStreams.set(socket.id, { timer, includeHrv, intervalMs, mode });
  socket.emit('stream:status', { running: true, intervalMs, includeHrv, mode });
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
