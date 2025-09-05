"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const createRoom = async () => {
    setCreating(true); setError('');
    try {
      const res = await fetch('/api/rooms', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      router.push(`/room/${data.roomCode}`);
    } catch (e) {
      setError(e.message);
    } finally { setCreating(false); }
  };

  const joinRoom = async (e) => {
    e.preventDefault();
    if (!joinCode) return;
    setError('');
    try {
      const res = await fetch('/api/rooms/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomCode: joinCode.trim().toUpperCase() }) });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Join failed');
      }
      router.push(`/room/${joinCode.trim().toUpperCase()}`);
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <Card className="w-full max-w-md bg-white/90 backdrop-blur">
        <CardHeader>
          <CardTitle>Realtime Whiteboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="text-sm font-medium">Create a new room</div>
              <Button onClick={createRoom} disabled={creating} className="w-full">{creating ? 'Creating...' : 'Create Room'}</Button>
            </div>
            <form onSubmit={joinRoom} className="space-y-2">
              <div className="text-sm font-medium">Join existing room</div>
              <Input placeholder="Enter room code" value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} maxLength={6} />
              <Button type="submit" variant="outline" className="w-full">Join</Button>
            </form>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <p className="text-xs text-neutral-500 leading-relaxed">Rooms are stored only in memory and will reset when the server restarts. Share the room code with collaborators to start drawing together.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
