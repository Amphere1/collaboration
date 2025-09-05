import { addClient, roomExists } from '@/lib/rooms';

export async function GET(request, { params }) {
  const { code } = params;
  if (!roomExists(code)) return new Response('Room not found', { status: 404 });

  const stream = new ReadableStream({
    start(controller) {
      const remove = addClient(code, controller);
      const close = () => {
        remove();
        try { controller.close(); } catch (_) {}
      };
      request.signal.addEventListener('abort', close);
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    }
  });
}

export const dynamic = 'force-dynamic';
