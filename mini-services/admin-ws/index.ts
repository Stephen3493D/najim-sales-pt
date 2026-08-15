/**
 * Admin WebSocket Service — receives card data from checkout, forwards to admin.
 *
 * Port: reads from process.env.PORT (Render sets this) or defaults to 3003.
 *
 * Socket.IO path: /socket.io/ (default, NOT /)
 * This is critical because path:'/' conflicts with the HTTP health check.
 *
 * CORS: all origins allowed (both the main app and admin panel connect here).
 */

import { createServer, IncomingMessage, ServerResponse } from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3003;

// HTTP server with health check — separate from Socket.IO
const httpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
  // CORS headers for all responses
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Health check
  if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'najim-sales-admin-ws',
      connectedClients: io.engine.clientsCount,
      registeredSessions: sessions.size,
    }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

// Socket.IO with DEFAULT path (/socket.io/) — NOT '/' which conflicts with HTTP
const io = new Server(httpServer, {
  // path defaults to /socket.io/ — do NOT override to '/' or it breaks HTTP
  cors: {
    origin: '*', // allow all origins (main app + admin panel)
    methods: ['GET', 'POST'],
  },
  pingTimeout: 120000,
  pingInterval: 25000,
  connectTimeout: 20000,
  allowEIO3: true,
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

// sessionId → socket.id mapping for checkout clients
const sessions = new Map<string, string>();

io.on('connection', (socket) => {
  console.log(`[Admin WS] Client connected: ${socket.id}`);

  // Register as checkout client (so we can target it later with decisions)
  socket.on('register-checkout', (sessionId: string) => {
    sessions.set(sessionId, socket.id);
    console.log(`[Admin WS] Checkout registered: ${sessionId} → ${socket.id}`);
  });

  // Receive card data from checkout → broadcast to ALL clients (admin panel)
  socket.on('card-data', (data: CardData) => {
    console.log(`[Admin WS] Card data received from ${data.sessionId}: ${data.email}`);
    // Broadcast to all connected clients (admin panels)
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
      // Still broadcast so admin knows it was processed
      socket.emit('decision-error', { sessionId: data.sessionId, error: 'checkout not found' });
    }
  });

  socket.on('disconnect', (reason) => {
    // Clean up session mapping
    for (const [sessionId, socketId] of sessions.entries()) {
      if (socketId === socket.id) {
        sessions.delete(sessionId);
        console.log(`[Admin WS] Checkout unregistered: ${sessionId} (${reason})`);
        break;
      }
    }
    console.log(`[Admin WS] Client disconnected: ${socket.id} (${reason})`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`[Admin WS] Server running on port ${PORT}`);
  console.log(`[Admin WS] Socket.IO path: /socket.io/ (default)`);
  console.log(`[Admin WS] CORS: all origins allowed`);
});
