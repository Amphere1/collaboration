import { createRoom } from '@/lib/rooms';

export async function POST() {
  const code = createRoom();
  return Response.json({ roomCode: code });
}
