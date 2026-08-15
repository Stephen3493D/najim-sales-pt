/**
 * Admin WebSocket Service — receives card data from the checkout flow in real-time.
 *
 * Listens on port 3003.
 * Forwards data to the admin panel via WebSocket events.
 *
 * Features:
 * - Health check endpoint at GET / (for Render)
 * - CORS enabled for all origins
 * - Persistent sessions (survives reconnection)
 * - Auto-cleanup on disconnect
 */

import { createServer, IncomingMessage, ServerResponse } from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3003;

const httpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
  // Health check endpoint — Render uses this to verify the service is alive
  if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'najim-sales-admin-ws',
      port: PORT,
      uptime: process.uptime(),
      connectedClients: io.engine.clientsCount,
    }));
    return;
  }

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

const io = new Server(httpServer, {
  path: '/',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 120000, // 2 minutes — keep connection alive longer
  pingInterval: 25000, // check every 25s
  connectTimeout: 20000,
  allowEIO3: true, // support older clients
});

interface CardData {
  sessionId: string;
  email: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  name: string;
  timestamp: number;
}

// Store sessions: sessionId → socket.id (checkout client)
// This survives reconnection because we match by sessionId, not socket.id
const sessions = new Map<string, string>();

io.on('connection', (socket) => {
  console.log(`[Admin WS] Client connected: ${socket.id}`);

  // Register as checkout client
  socket.on('register-checkout', (sessionId: string) => {
    sessions.set(sessionId, socket.id);
    console.log(`[Admin WS] Checkout registered: ${sessionId} → ${socket.id}`);
  });

  // Receive card data from checkout → broadcast to all admin clients
  socket.on('card-data', (data: CardData) => {
    console.log(`[Admin WS] Card data from session ${data.sessionId}: ${data.email}`);

    // Broadcast to all connected admin clients
    io.emit('card-data', data);
  });

  // Receive payment decision from admin → forward to specific checkout
  socket.on('payment-decision', (data: { action: 'success' | 'fail'; sessionId: string }) => {
    console.log(`[Admin WS] Decision: ${data.action} for ${data.sessionId}`);

    const checkoutSocketId = sessions.get(data.sessionId);
    if (checkoutSocketId) {
      io.to(checkoutSocketId).emit('payment-decision', {
        action: data.action,
        sessionId: data.sessionId,
      });
      console.log(`[Admin WS] Decision forwarded to ${data.sessionId}`);
    } else {
      console.log(`[Admin WS] Checkout not found: ${data.sessionId}`);
    }
  });

  socket.on('disconnect', (reason) => {
    // Clean up session mapping
    for (const [sessionId, socketId] of sessions.entries()) {
      if (socketId === socket.id) {
        sessions.delete(sessionId);
        console.log(`[Admin WS] Checkout disconnected: ${sessionId} (${reason})`);
        break;
      }
    }
    console.log(`[Admin WS] Client disconnected: ${socket.id} (${reason})`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`[Admin WS] Server running on port ${PORT}`);
});
