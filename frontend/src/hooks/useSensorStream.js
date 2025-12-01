import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const DEFAULT_SETTINGS = {
  intervalMs: Number(import.meta.env.VITE_STREAM_INTERVAL || 50),
  includeHrv: true,
  mode: 'Resting' // Default activity mode
};

const MAX_POINTS = 600;

export function useSensorStream() {
  const socketRef = useRef();
  const [readings, setReadings] = useState([]);
  const [status, setStatus] = useState({ running: false, ...DEFAULT_SETTINGS });
  const [connectionState, setConnectionState] = useState('disconnected');

  const backendUrl = useMemo(() => {
    return import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  }, []);

  useEffect(() => {
    const socket = io(backendUrl, {
      transports: ['websocket'],
      autoConnect: true
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnectionState('connected'));
    socket.on('disconnect', () => setConnectionState('disconnected'));

    socket.on('accelerometer:data', (payload) => {
      setReadings((prev) => {
        const next = [...prev, payload];
        if (next.length > MAX_POINTS) {
          next.splice(0, next.length - MAX_POINTS);
        }
        return next;
      });
    });

    socket.on('stream:status', (payload) => {
      setStatus((prev) => ({ ...prev, ...payload }));
    });

    return () => {
      socket.disconnect();
    };
  }, [backendUrl]);

  const startStream = useCallback((options) => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.emit('stream:start', { ...DEFAULT_SETTINGS, ...options });
  }, []);

  const stopStream = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.emit('stream:stop');
  }, []);

  return {
    readings,
    status,
    connectionState,
    startStream,
    stopStream
  };
}
