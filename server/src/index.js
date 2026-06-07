require('dotenv').config();

const http = require('http');
const { EventEmitter } = require('events');
const { Server } = require('socket.io');

const { createApp } = require('./app');
const { syncDatabase } = require('./models');

const port = Number(process.env.PORT || 4000);
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const riskEvents = new EventEmitter();
const app = createApp({ riskEvents });
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  path: '/ws/risk',
  cors: {
    origin: clientOrigin,
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.emit('risk:connected', {
    message: 'Connected to grifap risk stream',
    timestamp: new Date().toISOString(),
  });
});

riskEvents.on('risk:update', (payload) => {
  io.emit('risk:update', payload);
});

async function bootstrap() {
  if (process.env.DB_SYNC === 'true') {
    await syncDatabase();
  }

  httpServer.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`grifap API listening on http://localhost:${port}`);
    // eslint-disable-next-line no-console
    console.log(`Risk WebSocket path ready at /ws/risk`);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start grifap API', error);
  process.exit(1);
});
