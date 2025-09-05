import { roomExists } from '@/lib/rooms';

export async function POST(request) {
  try {
    const body = await request.json();
    const { roomCode } = body || {};
    if (!roomCode) return Response.json({ error: 'roomCode required' }, { status: 400 });
    if (!roomExists(roomCode)) return Response.json({ error: 'Room not found' }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
}
