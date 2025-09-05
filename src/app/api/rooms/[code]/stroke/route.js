import { addStroke, roomExists } from '@/lib/rooms';

export async function POST(request, { params }) {
  const { code } = params;
  if (!roomExists(code)) return Response.json({ error: 'Room not found' }, { status: 404 });
  try {
    const body = await request.json();
    const { stroke } = body || {};
    if (!stroke || !stroke.type) return Response.json({ error: 'stroke invalid' }, { status: 400 });
    addStroke(code, stroke);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
}

export const dynamic = 'force-dynamic';
