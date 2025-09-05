'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function RoomPage({ params }) {
  const { code } = params;
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [strokes, setStrokes] = useState([]);
  const [color, setColor] = useState('#111111');
  const [size, setSize] = useState(4);
  const drawing = useRef(false);
  const currentPoints = useRef([]);

  // Setup SSE
  useEffect(() => {
    const es = new EventSource(`/api/rooms/${code}/stream`);
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'init') setStrokes(data.strokes || []);
        else if (data.type === 'stroke') setStrokes(prev => [...prev, data.stroke]);
        else if (data.type === 'clear') setStrokes([]);
      } catch (_) {}
    };
    return () => es.close();
  }, [code]);

  // Canvas resize + context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = canvas.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.clientHeight * window.devicePixelRatio;
      const ctx = canvas.getContext('2d');
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctxRef.current = ctx;
      redraw();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [strokes]);

  const redraw = useCallback(() => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) {
      if (s.type !== 'stroke') continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      s.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }
  }, [strokes]);

  useEffect(() => { redraw(); }, [strokes, redraw]);

  const pointerPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const finishStroke = async () => {
    drawing.current = false;
    if (currentPoints.current.length < 2) { currentPoints.current = []; return; }
    const stroke = { id: Date.now() + '-' + Math.random().toString(16).slice(2), type: 'stroke', points: currentPoints.current, color, size };
    currentPoints.current = [];
    // Optimistic update
    setStrokes(prev => [...prev, stroke]);
    fetch(`/api/rooms/${code}/stroke`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stroke }) });
  };

  const onPointerDown = (e) => {
    drawing.current = true;
    currentPoints.current = [pointerPos(e)];
  };
  const onPointerMove = (e) => {
    if (!drawing.current) return;
    currentPoints.current.push(pointerPos(e));
    // draw incremental
    const ctx = ctxRef.current;
    const pts = currentPoints.current;
    if (pts.length < 2) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.beginPath();
    const p1 = pts[pts.length - 2];
    const p2 = pts[pts.length - 1];
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  };
  const onPointerUp = () => finishStroke();
  const onPointerLeave = () => { if (drawing.current) finishStroke(); };

  const clearBoard = () => {
    fetch(`/api/rooms/${code}/stroke`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stroke: { type: 'clear' } }) });
    setStrokes([]);
  };

  return (
    <div className="flex flex-col h-screen w-screen">
      <div className="flex items-center gap-4 p-2 border-b bg-white/80 backdrop-blur z-10">
        <div className="font-semibold text-sm">Room: {code}</div>
        <label className="flex items-center gap-1 text-xs">Color <Input type="color" value={color} onChange={e => setColor(e.target.value)} className="h-8 w-10 p-1" /></label>
        <label className="flex items-center gap-1 text-xs">Size <input type="range" min={1} max={30} value={size} onChange={e => setSize(Number(e.target.value))} /></label>
        <Button size="sm" variant="outline" onClick={clearBoard}>Clear</Button>
        <Button size="sm" variant="ghost" onClick={() => navigator.clipboard.writeText(window.location.href)}>Copy Link</Button>
      </div>
      <div className="flex-1 relative bg-neutral-50">
        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none cursor-crosshair"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerLeave}
        />
      </div>
    </div>
  );
}
