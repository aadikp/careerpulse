import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server as SocketServer } from 'socket.io';
import { connectDB } from './config/db.js';
import authRouter from './routes/auth.js';
import resumeRouter from './routes/resume.js';
import applicationRouter from './routes/application.js';
import interviewRouter from './routes/interview.js';
import { registerInterviewSocket } from './sockets/interviewSocket.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Dynamic CORS Shielding for HTTP & Socket.io
const allowedOrigin = process.env.NODE_ENV === 'production'
  ? (process.env.CLIENT_URL || process.env.FRONTEND_URL)
  : 'http://localhost:5173';

app.use(cors({
  origin: allowedOrigin || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// HTTP server instance to support both Express routes & Socket.io websockets
const server = http.createServer(app);

const io = new SocketServer(server, {
  cors: {
    origin: allowedOrigin || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

export { io };

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/resume', resumeRouter);
app.use('/api/applications', applicationRouter);
app.use('/api/interview', interviewRouter);

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'CareerPulse API is running', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

// Connect to MongoDB Atlas and start HTTP + WS server
connectDB().then(() => {
  registerInterviewSocket(io);
  server.listen(PORT, () => console.log(`🚀  Server running on port ${PORT}`));
});
