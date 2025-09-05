// Simple in-memory room store (NOT for production use)
// Structure: rooms = { [code]: { strokes: Stroke[], clients: Set<Controller>, createdAt, lastActivity } }

const rooms = {};

function generateRoomCode(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function createRoom() {
  let code;
  do {
    code = generateRoomCode();
  } while (rooms[code]);
  rooms[code] = { strokes: [], clients: new Set(), createdAt: Date.now(), lastActivity: Date.now() };
  return code;
}

export function roomExists(code) {
  return !!rooms[code];
}

export function getRoom(code) {
  return rooms[code];
}

export function addStroke(code, stroke) {
  const room = rooms[code];
  if (!room) return;
  if (stroke.type === 'clear') {
    room.strokes = [];
  } else if (stroke.type === 'stroke') {
    room.strokes.push(stroke);
    // Limit memory: keep last 500 strokes
    if (room.strokes.length > 500) room.strokes.splice(0, room.strokes.length - 500);
  }
  room.lastActivity = Date.now();
  broadcast(code, { type: stroke.type, stroke });
}

export function addClient(code, controller) {
  const room = rooms[code];
  if (!room) return () => {};
  room.clients.add(controller);
  room.lastActivity = Date.now();
  // Send initial payload
  send(controller, { type: 'init', strokes: room.strokes });
  return () => {
    room.clients.delete(controller);
  };
}

function send(controller, data) {
  try {
    controller.enqueue(`data: ${JSON.stringify(data)}\n\n`);
  } catch (_) {
    // ignore broken connections
  }
}

export function broadcast(code, data) {
  const room = rooms[code];
  if (!room) return;
  for (const controller of room.clients) {
    send(controller, data);
  }
}

// Periodic cleanup of inactive rooms (> 12h inactivity)
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of Object.entries(rooms)) {
    if (room.clients.size === 0 && now - room.lastActivity > 12 * 60 * 60 * 1000) {
      delete rooms[code];
    }
  }
}, 30 * 60 * 1000);
