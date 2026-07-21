import { io } from 'socket.io-client';

let socket = null;

const RENDER_BACKEND_URL = 'https://careerpulse-backend-q9wj.onrender.com';

/**
 * Returns a singleton Socket.io client connection to the /interview namespace.
 * Attaches the stored JWT token for socket authentication.
 */
export function getInterviewSocket() {
  if (socket && socket.connected) return socket;

  const token = localStorage.getItem('cp_token');
  if (!token) {
    throw new Error('No auth token found — please log in first');
  }

  socket = io(`${RENDER_BACKEND_URL}/interview`, {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('[Socket.io] Connected to /interview namespace on Render');
  });

  socket.on('connect_error', (err) => {
    console.error('[Socket.io] Connection error:', err.message);
  });

  return socket;
}

/**
 * Disconnects socket connection on session unmount.
 */
export function disconnectInterviewSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
