// Local / normal server: HTTP + Socket.io + reminders.
// (On Vercel the app in app.js is used instead, see api/index.js.)
require('dotenv').config();

const http = require('http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const User = require('./models/User');
const startReminders = require('./utils/reminders');

const app = require('./app');
const { allowedOrigins, jwtSecret: secret } = app;

connectDB();

const server = http.createServer(app);

const io = new Server(server, { cors: { origin: allowedOrigins } });

io.use(async (socket, next) => {
  try {
    const decoded = jwt.verify(socket.handshake.auth.token, secret);
    const user = await User.findById(decoded.id).select('_id passwordChangedAt');
    if (!user) return next(new Error('Unauthorized'));
    if (user.passwordChangedAt && Math.floor(user.passwordChangedAt.getTime() / 1000) > decoded.iat) {
      return next(new Error('Unauthorized'));
    }
    socket.userId = String(user._id);
    next();
  } catch (error) {
    next(new Error('Unauthorized'));
  }
});
io.on('connection', (socket) => socket.join(`user:${socket.userId}`));

app.set('io', io);
startReminders(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  io.close();
  server.close(() => mongoose.connection.close(false).then(() => process.exit(0), () => process.exit(1)));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = { app, server };