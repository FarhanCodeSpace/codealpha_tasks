import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Konva from 'konva';
import { Stage, Layer, Line, Rect, Circle, Text } from 'react-konva';
import {
  Pen,
  Square,
  Circle as CircleIcon,
  Type,
  Eraser,
  Undo,
  Trash2,
  ArrowLeft,
  Download,
} from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { useAuthStore } from '@/stores/authStore';
import { useRoomStore } from '@/stores/roomStore';
import type { WhiteboardDrawEvent, WhiteboardCursorEvent } from '@nexus/shared-types';
import { getUserColor, cn } from '@/lib/utils';
import { nanoid } from 'nanoid';
import { toast } from 'sonner';

type Tool = 'freehand' | 'rectangle' | 'circle' | 'text' | 'eraser';

interface DrawElement {
  id: string;
  tool: Tool;
  points: number[];
  color: string;
  strokeWidth: number;
  userId: string;
}

interface CursorState {
  userId: string;
  username: string;
  x: number;
  y: number;
  color: string;
}

const COLORS = [
  '#06b6d4', '#ffffff', '#f59e0b', '#10b981',
  '#ef4444', '#8b5cf6', '#ec4899', '#64748b',
];
const STROKE_WIDTHS = [2, 4, 8, 12];

export function WhiteboardPage({ onClose }: { onClose?: () => void } = {}) {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user, accessToken } = useAuthStore();
  const { socket } = useSocket();

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const isDrawing = useRef(false);
  const currentLineRef = useRef<DrawElement | null>(null);

  const [tool, setTool] = useState<Tool>('freehand');
  const [color, setColor] = useState('#06b6d4');
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [elements, setElements] = useState<DrawElement[]>(() => {
    if (!roomId) return [];
    try {
      const saved = localStorage.getItem(`fcs-whiteboard-${roomId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cursors, setCursors] = useState<Map<string, CursorState>>(new Map());
  const [stageSize, setStageSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 800,
    height: typeof window !== 'undefined' ? window.innerHeight - 56 : 600,
  });

  // ── Sync elements to localStorage backup ──────────────────────
  useEffect(() => {
    if (!roomId) return;
    try {
      localStorage.setItem(`fcs-whiteboard-${roomId}`, JSON.stringify(elements));
    } catch {}
  }, [elements, roomId]);

  // ── Container & resize handler ───────────────────────────────
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.clientWidth || window.innerWidth,
          height: containerRef.current.clientHeight || (window.innerHeight - 56),
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // ── Socket events & room joining ─────────────────────────────
  useEffect(() => {
    if (!socket || !roomId) return;

    // Join room and request stroke history
    socket.emit('whiteboard:join', { roomId, accessToken: accessToken ?? undefined });

    socket.on('whiteboard:history', (history: WhiteboardDrawEvent[]) => {
      if (Array.isArray(history) && history.length > 0) {
        setElements(history as DrawElement[]);
      }
    });

    socket.on('whiteboard:draw', (event: WhiteboardDrawEvent) => {
      setElements((prev) => {
        const existingIdx = prev.findIndex((e) => e.id === event.id);
        if (existingIdx !== -1) {
          const next = [...prev];
          next[existingIdx] = event as DrawElement;
          return next;
        }
        return [...prev, event as DrawElement];
      });
    });

    socket.on('whiteboard:cursor', (event: WhiteboardCursorEvent) => {
      setCursors((prev) => {
        const next = new Map(prev);
        next.set(event.userId, event as CursorState);
        return next;
      });
    });

    socket.on('whiteboard:clear', () => {
      setElements([]);
      if (roomId) localStorage.removeItem(`fcs-whiteboard-${roomId}`);
    });

    socket.on('whiteboard:undo', (userId: string) => {
      setElements((prev) => {
        const idx = [...prev].reverse().findIndex((e) => e.userId === userId);
        if (idx === -1) return prev;
        const newArr = [...prev];
        newArr.splice(newArr.length - 1 - idx, 1);
        return newArr;
      });
    });

    return () => {
      socket.off('whiteboard:history');
      socket.off('whiteboard:draw');
      socket.off('whiteboard:cursor');
      socket.off('whiteboard:clear');
      socket.off('whiteboard:undo');
    };
  }, [socket, roomId, accessToken]);

  // ── Mouse handlers ───────────────────────────────────────────
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!user) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;

    isDrawing.current = true;
    // Provide 4 numbers (x,y,x,y) initially to prevent Konva tension/spline NaN crash
    const newElement: DrawElement = {
      id: nanoid(),
      tool,
      points: [pos.x, pos.y, pos.x, pos.y],
      color: tool === 'eraser' ? '#070d1a' : color,
      strokeWidth: tool === 'eraser' ? 24 : strokeWidth,
      userId: user.id,
    };
    currentLineRef.current = newElement;
    setElements((prev) => [...prev, newElement]);
  }, [user, tool, color, strokeWidth]);

  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos || !user) return;

    // Emit cursor position
    socket?.emit('whiteboard:cursor', {
      userId: user.id,
      username: user.username,
      x: pos.x,
      y: pos.y,
      color: getUserColor(user.id),
    });

    if (!isDrawing.current || !currentLineRef.current) return;

    const current = currentLineRef.current;
    const newPoints =
      tool === 'freehand' || tool === 'eraser'
        ? [...current.points, pos.x, pos.y]
        : [current.points[0]!, current.points[1]!, pos.x, pos.y];

    const updatedElement = { ...current, points: newPoints };
    currentLineRef.current = updatedElement;

    setElements((prev) => {
      const next = [...prev];
      next[next.length - 1] = updatedElement;
      return next;
    });

    // Stream draw update live to other participants in room
    socket?.emit('whiteboard:draw', {
      id: updatedElement.id,
      tool: updatedElement.tool,
      points: updatedElement.points,
      color: updatedElement.color,
      strokeWidth: updatedElement.strokeWidth,
      userId: updatedElement.userId,
    });
  }, [user, tool, socket]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawing.current || !currentLineRef.current) return;
    isDrawing.current = false;

    const finalElement = currentLineRef.current;
    currentLineRef.current = null;

    // Emit final stroke to socket
    socket?.emit('whiteboard:draw', {
      id: finalElement.id,
      tool: finalElement.tool,
      points: finalElement.points,
      color: finalElement.color,
      strokeWidth: finalElement.strokeWidth,
      userId: finalElement.userId,
    });
  }, [socket]);

  // ── Undo ────────────────────────────────────────────────────
  const handleUndo = () => {
    if (!user) return;
    setElements((prev) => {
      const idx = [...prev].reverse().findIndex((e) => e.userId === user.id);
      if (idx === -1) return prev;
      const newArr = [...prev];
      newArr.splice(newArr.length - 1 - idx, 1);
      return newArr;
    });
    socket?.emit('whiteboard:undo');
  };

  // ── Clear ────────────────────────────────────────────────────
  const handleClear = () => {
    setElements([]);
    socket?.emit('whiteboard:clear');
  };

  // ── Export ───────────────────────────────────────────────────
  const handleExport = () => {
    const uri = stageRef.current?.toDataURL({ mimeType: 'image/png' });
    if (!uri) return;
    const link = document.createElement('a');
    link.download = `nexus-whiteboard-${roomId}.png`;
    link.href = uri;
    link.click();
    toast.success('Whiteboard exported!');
  };

  // ── Render element safely ───────────────────────────────────
  const renderElement = (el: DrawElement) => {
    if (!el.points || el.points.length < 2) return null;

    const props = {
      key: el.id,
      stroke: el.color,
      strokeWidth: el.strokeWidth,
      lineCap: 'round' as const,
      lineJoin: 'round' as const,
      fill: 'transparent',
    };

    if (el.tool === 'freehand' || el.tool === 'eraser') {
      const tensionProps = el.points.length >= 4 ? { tension: 0.4 } : {};
      return <Line {...props} points={el.points} {...tensionProps} />;
    }
    if (el.tool === 'rectangle' && el.points.length >= 4) {
      const [x1, y1, x2, y2] = el.points as [number, number, number, number];
      return (
        <Rect
          key={el.id}
          x={Math.min(x1, x2)}
          y={Math.min(y1, y2)}
          width={Math.abs(x2 - x1)}
          height={Math.abs(y2 - y1)}
          stroke={el.color}
          strokeWidth={el.strokeWidth}
          fill="transparent"
        />
      );
    }
    if (el.tool === 'circle' && el.points.length >= 4) {
      const [x1, y1, x2, y2] = el.points as [number, number, number, number];
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      const r = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2)) / 2;
      return (
        <Circle
          key={el.id}
          x={cx}
          y={cy}
          radius={r}
          stroke={el.color}
          strokeWidth={el.strokeWidth}
          fill="transparent"
        />
      );
    }
    return null;
  };

  return (
    <div className="h-full w-full bg-[#070d1a] flex flex-col overflow-hidden">
      {/* ── Toolbar ───────────────────────────────────────────── */}
      <div className="h-14 glass border-b border-border/30 flex items-center justify-between px-4 z-10 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          <button
            onClick={() => (onClose ? onClose() : navigate(`/room/${roomId}`))}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mr-3 shrink-0"
            aria-label="Back to room"
          >
            <ArrowLeft size={16} />
            {onClose ? 'Close Whiteboard' : 'Back'}
          </button>

          {/* Tools */}
          {(
            [
              { t: 'freehand', icon: <Pen size={16} />, label: 'Freehand' },
              { t: 'rectangle', icon: <Square size={16} />, label: 'Rectangle' },
              { t: 'circle', icon: <CircleIcon size={16} />, label: 'Circle' },
              { t: 'eraser', icon: <Eraser size={16} />, label: 'Eraser' },
            ] as { t: Tool; icon: React.ReactNode; label: string }[]
          ).map(({ t, icon, label }) => (
            <button
              key={t}
              onClick={() => setTool(t)}
              aria-label={label}
              className={cn(
                'w-9 h-9 rounded-lg flex items-center justify-center transition-all shrink-0',
                tool === t
                  ? 'bg-primary text-primary-foreground shadow-glow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-2'
              )}
            >
              {icon}
            </button>
          ))}

          <div className="w-px h-6 bg-border/50 mx-1 shrink-0" />

          {/* Colors */}
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Color ${c}`}
              className={cn(
                'w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 shrink-0',
                color === c ? 'border-white scale-125' : 'border-transparent'
              )}
              style={{ backgroundColor: c }}
            />
          ))}

          <div className="w-px h-6 bg-border/50 mx-1 shrink-0" />

          {/* Stroke width */}
          {STROKE_WIDTHS.map((w) => (
            <button
              key={w}
              onClick={() => setStrokeWidth(w)}
              aria-label={`Stroke width ${w}`}
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0',
                strokeWidth === w ? 'bg-surface-3' : 'hover:bg-surface-2'
              )}
            >
              <div
                className="rounded-full bg-foreground"
                style={{ width: Math.max(4, w), height: Math.max(4, w) }}
              />
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleUndo}
            className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-surface-2"
            aria-label="Undo"
          >
            <Undo size={16} />
          </button>
          <button
            onClick={handleClear}
            className="text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-destructive/10"
            aria-label="Clear whiteboard"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={handleExport}
            className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-surface-2"
            aria-label="Export whiteboard"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* ── Canvas ────────────────────────────────────────────── */}
      <div ref={containerRef} className="flex-1 overflow-hidden cursor-crosshair relative">
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={(e) => handleMouseDown(e as unknown as Konva.KonvaEventObject<MouseEvent>)}
          onTouchMove={(e) => handleMouseMove(e as unknown as Konva.KonvaEventObject<MouseEvent>)}
          onTouchEnd={handleMouseUp}
        >
          <Layer>
            {elements.map((el) => renderElement(el))}
          </Layer>

          {/* Cursor layer */}
          <Layer>
            {[...cursors.values()].map((cursor) => (
              cursor.userId !== user?.id && (
                <Text
                  key={cursor.userId}
                  x={cursor.x + 12}
                  y={cursor.y}
                  text={cursor.username}
                  fontSize={12}
                  fill={cursor.color}
                  fontFamily="Inter, sans-serif"
                />
              )
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}

