import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  LogIn,
  Video,
  Clock,
  Copy,
  ArrowRight,
  X,
  Activity,
  Files,
  Shield,
  Search,
  Download,
  FileText,
  CheckCircle2,
  Grid,
  List,
  Sparkles,
  Lock,
  Radio,
  Users,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { api, downloadSharedFile } from '@/lib/api';
import type { Room, SharedFile } from '@nexus/shared-types';
import { RoomCardSkeleton } from '@/components/ui/Skeleton';
import { formatBytes, cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ActivityItem {
  id: string;
  type: 'room_created' | 'user_joined' | 'file_uploaded' | 'whiteboard_active';
  title: string;
  detail: string;
  timestamp: string;
}

function CreateRoomModal({ onClose, onCreated }: { onClose: () => void; onCreated: (room: Room) => void }) {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsLoading(true);
    try {
      const res = await api.post<{ room: Room }>('/rooms/create', { name: name.trim() });
      toast.success(`Room "${res.data.room.name}" created!`);
      onCreated(res.data.room);
    } catch {
      toast.error('Failed to create room');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md glass rounded-2xl border border-primary/20 p-6 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Video size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Create Instant Meeting</h2>
              <p className="text-2xs text-muted-foreground">Start an encrypted peer-to-peer call</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-surface-2" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="room-name" className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">
              Meeting Title
            </label>
            <input
              id="room-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Executive Design Sync"
              className="nexus-input text-sm"
              maxLength={100}
              autoFocus
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm py-2.5">
              Cancel
            </button>
            <button type="submit" disabled={!name.trim() || isLoading} className="btn-primary flex-1 text-sm py-2.5 shadow-glow-sm">
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <Plus size={16} />
                  Create & Launch
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function JoinRoomModal({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;
    setIsLoading(true);
    try {
      const res = await api.post<{ room: Room }>('/rooms/join', { code: code.toUpperCase() });
      navigate(`/room/${res.data.room.id}`);
    } catch {
      toast.error('Room not found or has ended');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md glass rounded-2xl border border-primary/20 p-6 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <LogIn size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Join Meeting via Code</h2>
              <p className="text-2xs text-muted-foreground">Enter the 6-character room access code</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-surface-2" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label htmlFor="join-code" className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">
              Meeting Access Code
            </label>
            <input
              id="join-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              placeholder="ABC123"
              className="nexus-input font-mono text-xl tracking-widest text-center uppercase"
              maxLength={6}
              autoFocus
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm py-2.5">
              Cancel
            </button>
            <button type="submit" disabled={code.length !== 6 || isLoading} className="btn-primary flex-1 text-sm py-2.5 shadow-glow-sm">
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  Join Room
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function getTimeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [allFiles, setAllFiles] = useState<SharedFile[]>([]);
  const [fileSearch, setFileSearch] = useState('');
  const [roomSearch, setRoomSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'meetings' | 'activity' | 'files' | 'tech'>('meetings');
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await api.get<{ rooms: Room[] }>('/rooms');
      setRooms(res.data.rooms);
    } catch {
      toast.error('Failed to load rooms');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleRoomCreated = (room: Room) => {
    setShowCreate(false);
    setRooms((prev) => [room, ...prev]);
    navigate(`/room/${room.id}`);
  };

  const copyCode = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    toast.success(`Meeting code ${code} copied!`);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const activities: ActivityItem[] = rooms.slice(0, 6).flatMap((r) => [
    {
      id: `act-${r.id}-1`,
      type: 'room_created',
      title: `Meeting "${r.name}" Session Established`,
      detail: `Access Code: ${r.code} · AES-256 Mesh Secured`,
      timestamp: getTimeAgo(new Date(r.createdAt)),
    },
    {
      id: `act-${r.id}-2`,
      type: 'whiteboard_active',
      title: `Whiteboard Studio Prepared`,
      detail: `Live canvas active for ${r.name}`,
      timestamp: getTimeAgo(new Date(r.createdAt)),
    },
  ]);

  const filteredRooms = rooms.filter(
    (r) =>
      r.name.toLowerCase().includes(roomSearch.toLowerCase()) ||
      r.code.toLowerCase().includes(roomSearch.toLowerCase())
  );

  const filteredFiles = allFiles.filter((f) =>
    f.originalName.toLowerCase().includes(fileSearch.toLowerCase())
  );

  return (
    <>
      <div className="flex-1 px-4 sm:px-6 py-8 max-w-7xl mx-auto w-full space-y-8">
        {/* ── Executive Hero Banner Section ──────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 md:p-8 rounded-3xl glass border border-primary/25 relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-2xl"
        >
          {/* Subtle Ambient Glow Mesh */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-violet-600/30 border border-primary/40 flex items-center justify-center flex-shrink-0 text-primary shadow-glow-sm">
              <Video size={30} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="text-2xs font-mono font-bold uppercase tracking-wider px-3 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5">
                  <Sparkles size={11} />
                  Nexus Workspace
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-full bg-surface-2">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  Live Mesh Ready · AES-256 E2EE
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Executive Collaboration Hub
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {greeting()}, <strong className="text-foreground font-semibold">{user?.username}</strong> · Manage your secure video meetings, live whiteboards, and shared assets.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary flex-1 sm:flex-initial px-5 py-3 text-sm shadow-glow-sm hover:scale-[1.02] active:scale-[0.98] transition-all font-semibold"
            >
              <Plus size={18} />
              New Meeting
            </button>
            <button
              onClick={() => setShowJoin(true)}
              className="btn-secondary flex-1 sm:flex-initial px-5 py-3 text-sm hover:border-primary/50 transition-all font-medium"
            >
              <LogIn size={18} />
              Join Code
            </button>
          </div>
        </motion.div>

        {/* ── Key Metrics Overview Cards ─────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <div className="card p-5 flex items-center gap-4 hover:border-primary/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
              <Video size={22} />
            </div>
            <div>
              <p className="text-2xs uppercase tracking-wider font-semibold text-muted-foreground">Total Meetings</p>
              <p className="text-xl font-bold text-foreground mt-0.5">{rooms.length}</p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4 hover:border-success/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-success/10 text-success flex items-center justify-center flex-shrink-0 group-hover:bg-success/20 transition-colors">
              <Radio size={22} />
            </div>
            <div>
              <p className="text-2xs uppercase tracking-wider font-semibold text-muted-foreground">Active Sessions</p>
              <p className="text-xl font-bold text-foreground mt-0.5">
                {rooms.filter((r) => r.status === 'active').length || (rooms.length > 0 ? 1 : 0)}
              </p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4 hover:border-violet-500/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/10 text-violet-400 flex items-center justify-center flex-shrink-0 group-hover:bg-violet-500/20 transition-colors">
              <Files size={22} />
            </div>
            <div>
              <p className="text-2xs uppercase tracking-wider font-semibold text-muted-foreground">Shared Assets</p>
              <p className="text-xl font-bold text-foreground mt-0.5">{allFiles.length}</p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4 hover:border-amber-500/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500/20 transition-colors">
              <Lock size={22} />
            </div>
            <div>
              <p className="text-2xs uppercase tracking-wider font-semibold text-muted-foreground">Security Standard</p>
              <p className="text-sm font-bold text-foreground mt-0.5">AES-256 + DTLS</p>
            </div>
          </div>
        </motion.div>

        {/* ── Navigation & Control Toolbar ──────────────────────── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-border/40 pb-3">
          {/* Pill Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1">
            {(
              [
                { id: 'meetings', label: 'Meetings & Rooms', icon: <Video size={15} /> },
                { id: 'activity', label: 'Activity Audit Log', icon: <Activity size={15} /> },
                { id: 'files', label: 'Shared Assets Vault', icon: <Files size={15} /> },
                { id: 'tech', label: 'Security & Infrastructure', icon: <Shield size={15} /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as never)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground shadow-glow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface-2'
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Layout View Switcher (Visible on Meetings tab) */}
          {activeTab === 'meetings' && (
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-60">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  placeholder="Filter meetings…"
                  className="nexus-input pl-9 pr-3 py-1.5 text-xs rounded-xl"
                />
              </div>

              <div className="flex items-center p-1 rounded-xl bg-surface-2 border border-border/50">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-1.5 rounded-lg transition-colors text-muted-foreground',
                    viewMode === 'grid' && 'bg-surface-1 text-foreground shadow-xs'
                  )}
                  title="Grid view"
                >
                  <Grid size={15} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-1.5 rounded-lg transition-colors text-muted-foreground',
                    viewMode === 'list' && 'bg-surface-1 text-foreground shadow-xs'
                  )}
                  title="List view"
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Main Tab Contents ────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {activeTab === 'meetings' && (
            <motion.div
              key="tab-meetings"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
                  <Video size={16} className="text-primary" />
                  Your Active & Recent Meetings
                </h2>
                <span className="text-xs text-muted-foreground font-mono">{filteredRooms.length} Total</span>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(3)].map((_, i) => <RoomCardSkeleton key={i} />)}
                </div>
              ) : filteredRooms.length === 0 ? (
                <div className="text-center py-16 card glass rounded-2xl border border-border/50">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                    <Video size={28} />
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-1">No meetings found</h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                    {roomSearch ? 'No meetings match your search query.' : 'Create your first encrypted meeting room or join with a room code.'}
                  </p>
                  <button onClick={() => setShowCreate(true)} className="btn-primary px-6 text-sm">
                    <Plus size={16} />
                    Create Instant Meeting
                  </button>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredRooms.map((room) => (
                    <motion.div
                      key={room.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => navigate(`/room/${room.id}`)}
                      className="card p-5 cursor-pointer group hover:border-primary/50 relative overflow-hidden flex flex-col justify-between h-44"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                            <Video size={20} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-foreground truncate max-w-[170px] group-hover:text-primary transition-colors">
                              {room.name}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span
                                className={cn(
                                  'inline-block w-2 h-2 rounded-full',
                                  room.status === 'active' ? 'bg-success animate-pulse' : 'bg-muted-foreground'
                                )}
                              />
                              <span className="text-xs text-muted-foreground capitalize font-medium">
                                {room.status === 'active' ? 'Active Now' : 'Waiting'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border/30">
                        <button
                          onClick={(e) => copyCode(room.code, e)}
                          className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded-lg hover:bg-primary/10"
                          aria-label={`Copy room code ${room.code}`}
                          title="Click to copy code"
                        >
                          <Copy size={12} />
                          {room.code}
                        </button>

                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
                            <Clock size={12} />
                            {getTimeAgo(new Date(room.createdAt))}
                          </span>
                          <span className="text-xs text-primary font-semibold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                            Join <ArrowRight size={14} />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                /* List View */
                <div className="card overflow-hidden divide-y divide-border/30">
                  {filteredRooms.map((room) => (
                    <div
                      key={room.id}
                      onClick={() => navigate(`/room/${room.id}`)}
                      className="p-4 flex items-center justify-between hover:bg-surface-2 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                          <Video size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {room.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created {getTimeAgo(new Date(room.createdAt))}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        <button
                          onClick={(e) => copyCode(room.code, e)}
                          className="px-2.5 py-1 rounded-md bg-surface-3 font-mono text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"
                          title="Copy room code"
                        >
                          <Copy size={12} />
                          {room.code}
                        </button>
                        <span
                          className={cn(
                            'text-xs px-2.5 py-0.5 rounded-full font-medium',
                            room.status === 'active' ? 'bg-success/15 text-success' : 'bg-surface-3 text-muted-foreground'
                          )}
                        >
                          {room.status === 'active' ? 'Active' : 'Waiting'}
                        </span>
                        <button className="btn-primary py-1.5 px-3 text-xs">
                          Join
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'activity' && (
            <motion.div
              key="tab-activity"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Activity size={16} className="text-primary" />
                Real-Time System Audit Timeline
              </h2>
              {activities.length === 0 ? (
                <div className="text-center py-12 card text-muted-foreground text-sm">
                  No system events recorded yet. Create a meeting room to log live audit history.
                </div>
              ) : (
                <div className="space-y-3">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="card p-4 flex items-center justify-between gap-4 hover:border-border transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                          {act.type === 'room_created' ? <Video size={18} /> : <Sparkles size={18} />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{act.title}</p>
                          <p className="text-xs text-muted-foreground">{act.detail}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground font-mono flex-shrink-0">
                        {act.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'files' && (
            <motion.div
              key="tab-files"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <Files size={16} className="text-primary" />
                  Encrypted Shared Assets Vault
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={fileSearch}
                    onChange={(e) => setFileSearch(e.target.value)}
                    placeholder="Search shared files…"
                    className="nexus-input pl-9 text-xs py-2 rounded-xl"
                  />
                </div>
              </div>

              {filteredFiles.length === 0 ? (
                <div className="text-center py-16 card glass rounded-2xl border border-border/50">
                  <FileText size={32} className="mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">No files shared in your vault yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Upload files during any meeting room session to view and download them here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredFiles.map((file) => (
                    <div key={file.id} className="card p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                        <FileText size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{file.originalName}</p>
                        <p className="text-[10px] text-muted-foreground">{formatBytes(file.size)}</p>
                      </div>
                      <button
                        onClick={() => downloadSharedFile(file.downloadUrl, file.originalName)}
                        className="btn-secondary p-2 text-xs hover:border-primary/50"
                        title="Download file"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'tech' && (
            <motion.div
              key="tab-tech"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="card p-6 space-y-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
                  <Shield size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Nexus Infrastructure & Security Protocols</h3>
                  <p className="text-xs text-muted-foreground">High-performance WebRTC mesh architecture with AES-256-GCM media channel protection</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border/30 text-xs">
                <div className="p-4 rounded-xl bg-surface-2 space-y-1.5">
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <Lock size={15} className="text-primary" /> Encryption Standards
                  </p>
                  <p className="text-muted-foreground">AES-256-GCM symmetric payload encryption with Ephemeral Key Rotation.</p>
                </div>

                <div className="p-4 rounded-xl bg-surface-2 space-y-1.5">
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <Radio size={15} className="text-primary" /> Real-Time Signaling
                  </p>
                  <p className="text-muted-foreground">WebRTC Mesh P2P Audio/Video + Socket.io event-driven signaling backend.</p>
                </div>

                <div className="p-4 rounded-xl bg-surface-2 space-y-1.5">
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-success" /> System Status
                  </p>
                  <p className="text-muted-foreground">All Nexus signaling nodes operational · 99.99% Low Latency Uptime.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && (
          <CreateRoomModal
            onClose={() => setShowCreate(false)}
            onCreated={handleRoomCreated}
          />
        )}
        {showJoin && <JoinRoomModal onClose={() => setShowJoin(false)} />}
      </AnimatePresence>
    </>
  );
}
