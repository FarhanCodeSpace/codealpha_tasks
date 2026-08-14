import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  MessageSquare,
  Users,
  Phone,
  Files,
  Pen,
  MoreVertical,
  Copy,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useRoomStore } from '@/stores/roomStore';
import { useSocket } from '@/hooks/useSocket';
import { useWebRTC, type PeerState } from '@/hooks/useWebRTC';
import { api } from '@/lib/api';
import type { Room, ChatMessage, SharedFile } from '@nexus/shared-types';
import { Avatar } from '@/components/ui/Avatar';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { ChatPanel } from '@/components/room/ChatPanel';
import { FilesPanel } from '@/components/room/FilesPanel';
import { ParticipantsPanel } from '@/components/room/ParticipantsPanel';
import { WhiteboardPage } from '@/pages/WhiteboardPage';

// ── Video Tile ───────────────────────────────────────────────
function VideoTile({
  stream,
  username,
  userId,
  audioLevel,
  isLocal = false,
  isPinned = false,
  isMuted = false,
  isVideoOff = false,
  onClick,
}: {
  stream: MediaStream | null;
  username: string;
  userId: string;
  audioLevel?: number;
  isLocal?: boolean;
  isPinned?: boolean;
  isMuted?: boolean;
  isVideoOff?: boolean;
  onClick?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isSpeaking = (audioLevel ?? 0) > 15;

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      className={cn(
        'relative rounded-xl overflow-hidden bg-surface-2 aspect-video',
        'cursor-pointer group',
        isSpeaking && !isLocal && 'ring-2 ring-speaking',
        isPinned && 'ring-2 ring-primary'
      )}
    >
      {/* Video */}
      {stream && !isVideoOff ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-surface-2">
          <Avatar username={username} userId={userId} size="xl" />
        </div>
      )}

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Name badge */}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5
                      glass px-2.5 py-1 rounded-full text-xs font-medium text-white/90">
        {isMuted && <MicOff size={11} className="text-destructive" />}
        {isLocal ? `${username} (you)` : username}
      </div>

      {/* Audio level indicator */}
      {isSpeaking && (
        <div className="absolute top-2 right-2">
          <div className="flex gap-0.5 items-end h-5">
            {[0.5, 0.8, 0.6, 1, 0.7].map((h, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full bg-speaking"
                animate={{ scaleY: [1, h * 1.5, 1] }}
                transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }}
                style={{ height: `${h * 20}px`, transformOrigin: 'bottom' }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Screen sharing indicator */}
      {isLocal && (
        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {isPinned && (
            <span className="glass px-2 py-0.5 rounded-full text-2xs text-primary font-medium">
              Pinned
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}

// ── Control Button ───────────────────────────────────────────
function ControlButton({
  onClick,
  icon,
  activeIcon,
  label,
  isActive = false,
  isDanger = false,
  tooltip,
  badge,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  label: string;
  isActive?: boolean;
  isDanger?: boolean;
  tooltip?: string;
  badge?: number;
}) {
  return (
    <div className="relative group">
      <button
        onClick={onClick}
        aria-label={label}
        className={cn(
          'control-btn relative',
          isActive && !isDanger && 'bg-surface-3',
          isDanger && 'danger',
          !isActive && !isDanger && 'hover:bg-surface-2'
        )}
      >
        {isActive && activeIcon ? activeIcon : icon}
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center animate-pulse shadow-md">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </button>
      {tooltip && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2
                     glass px-2.5 py-1.5 rounded-lg text-xs text-foreground whitespace-nowrap
                     opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        >
          {tooltip}
        </div>
      )}
    </div>
  );
}

// ── Main Room Page ───────────────────────────────────────────
export function RoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user, accessToken } = useAuthStore();
  const {
    participants,
    pinnedUserId,
    isChatOpen,
    isParticipantsOpen,
    isFilesOpen,
    addParticipant,
    removeParticipant,
    updateParticipant,
    addMessage,
    setFiles,
    addFile,
    setPinnedUser,
    toggleChat,
    toggleParticipants,
    toggleFiles,
    setRoom,
    setParticipants,
    reset,
    messages,
    files,
  } = useRoomStore();

  const { socket } = useSocket();
  const {
    localStream,
    peers,
    mediaState,
    initLocalMedia,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
  } = useWebRTC(socket, roomId);

  const [room, setRoomLocal] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [unreadFilesCount, setUnreadFilesCount] = useState(0);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const leaveTimerRef = useRef<number | null>(null);
  const [showControls, setShowControls] = useState(true);
  const hideTimer = useRef<number | null>(null);

  const isChatOpenRef = useRef(isChatOpen);
  const isFilesOpenRef = useRef(isFilesOpen);

  useEffect(() => {
    isChatOpenRef.current = isChatOpen;
    if (isChatOpen) setUnreadChatCount(0);
  }, [isChatOpen]);

  useEffect(() => {
    isFilesOpenRef.current = isFilesOpen;
    if (isFilesOpen) setUnreadFilesCount(0);
  }, [isFilesOpen]);

  const playChime = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  }, []);

  // ── Load room data & initial files ──────────────────────────
  useEffect(() => {
    if (!roomId) return;
    api.get<{ room: Room }>(`/rooms/${roomId}`)
      .then((res) => {
        setRoomLocal(res.data.room);
        setRoom(res.data.room);
      })
      .catch(() => {
        toast.error('Room not found');
        navigate('/dashboard');
      })
      .finally(() => setIsLoading(false));

    // Fetch files shared in this room
    api.get<{ files: SharedFile[] }>(`/files/room/${roomId}`)
      .then((res) => setFiles(res.data.files))
      .catch(() => {});
  }, [roomId, navigate, setRoom, setFiles]);

  // ── Init media ───────────────────────────────────────────────
  useEffect(() => {
    initLocalMedia();
  }, [initLocalMedia]);

  // ── Socket room events ───────────────────────────────────────
  useEffect(() => {
    if (!socket || !roomId || !accessToken) return;

    socket.emit('room:join', { roomId, accessToken });

    socket.on('room:participants', (p) => setParticipants(p));
    socket.on('room:user-joined', (p) => {
      addParticipant(p);
      toast(`${p.username} joined`, { icon: '👋', duration: 2500 });
      playChime();
    });
    socket.on('room:user-left', (userId) => {
      const p = participants.find((x) => x.userId === userId);
      if (p) toast(`${p.username} left`, { icon: '🚪', duration: 2500 });
      removeParticipant(userId);
    });
    socket.on('room:state-update', (update) => updateParticipant(update as never));
    socket.on('chat:message', (msg) => {
      addMessage(msg as ChatMessage);
      if (!isChatOpenRef.current) {
        setUnreadChatCount((prev) => prev + 1);
        playChime();
      }
    });
    socket.on('file:shared', (file) => {
      addFile(file as SharedFile);
      toast.success(`${file.uploaderUsername} shared a file: ${file.originalName}`);
      if (!isFilesOpenRef.current) {
        setUnreadFilesCount((prev) => prev + 1);
        playChime();
      }
    });

    return () => {
      socket.emit('room:leave');
      socket.off('room:participants');
      socket.off('room:user-joined');
      socket.off('room:user-left');
      socket.off('room:state-update');
      socket.off('chat:message');
      socket.off('file:shared');
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, roomId, accessToken]);

  // ── Auto-hide controls ───────────────────────────────────────
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShowControls(false), 3000);
  }, []);

  useEffect(() => {
    showControlsTemporarily();
    window.addEventListener('mousemove', showControlsTemporarily);
    window.addEventListener('keydown', showControlsTemporarily);
    return () => {
      window.removeEventListener('mousemove', showControlsTemporarily);
      window.removeEventListener('keydown', showControlsTemporarily);
    };
  }, [showControlsTemporarily]);

  // ── Keyboard shortcuts ───────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'm' || e.key === 'M') toggleAudio();
      if (e.key === 'v' || e.key === 'V') toggleVideo();
      if (e.key === 'Escape') {
        if (leaveConfirm) {
          setLeaveConfirm(false);
          if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleAudio, toggleVideo, leaveConfirm]);

  // ── Leave room ───────────────────────────────────────────────
  const handleLeave = () => {
    reset();
    navigate('/dashboard');
    toast('You left the meeting', { icon: '👋' });
  };

  // ── Build video grid ─────────────────────────────────────────
  const allPeers: PeerState[] = [...peers.values()];
  const pinnedPeer = pinnedUserId
    ? peers.get(pinnedUserId) ?? null
    : null;
  const gridPeers = pinnedUserId
    ? allPeers.filter((p) => p.userId !== pinnedUserId)
    : allPeers;

  const gridCols =
    gridPeers.length === 0 ? 'grid-cols-1' :
    gridPeers.length === 1 ? 'grid-cols-2' :
    gridPeers.length <= 3 ? 'grid-cols-2' :
    'grid-cols-3';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Joining meeting…</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#070d1a] flex flex-col overflow-hidden"
      onMouseMove={showControlsTemporarily}
    >
      {/* ── Header ────────────────────────────────────────────── */}
      <AnimatePresence>
        {showControls && (
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-0 left-0 right-0 z-30 h-14 glass border-b border-border/30
                       flex items-center justify-between px-4"
          >
            <div className="flex items-center gap-3">
              <h1 className="text-sm font-semibold text-foreground">{room?.name}</h1>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(room?.code ?? '');
                  toast.success('Room code copied!');
                }}
                className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground
                           hover:text-primary transition-colors px-2 py-1 rounded-md hover:bg-primary/10"
                aria-label={`Copy room code ${room?.code}`}
              >
                <Copy size={11} />
                {room?.code}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {participants.length + 1} participant{participants.length !== 0 ? 's' : ''}
              </span>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* ── Main area ─────────────────────────────────────────── */}
      <div className="flex flex-1 pt-14 pb-24">
        {/* Video grid */}
        <div className="flex-1 p-3 overflow-hidden">
          {pinnedPeer ? (
            <div className="flex flex-col h-full gap-3">
              {/* Pinned main view */}
              <div className="flex-1">
                <VideoTile
                  stream={pinnedPeer.stream}
                  username={pinnedPeer.username}
                  userId={pinnedPeer.userId}
                  audioLevel={pinnedPeer.audioLevel}
                  isPinned
                  onClick={() => setPinnedUser(null)}
                />
              </div>
              {/* Strip of other tiles */}
              <div className="flex gap-3 h-32">
                {/* Local */}
                <VideoTile
                  stream={localStream}
                  username={user?.username ?? ''}
                  userId={user?.id ?? ''}
                  isLocal
                  isMuted={!mediaState.isAudioEnabled}
                  isVideoOff={!mediaState.isVideoEnabled}
                  onClick={() => setPinnedUser(null)}
                />
                {gridPeers.map((p) => (
                  <VideoTile
                    key={p.userId}
                    stream={p.stream}
                    username={p.username}
                    userId={p.userId}
                    audioLevel={p.audioLevel}
                    onClick={() => setPinnedUser(p.userId)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className={cn('grid gap-3 h-full', gridCols)}>
              <AnimatePresence>
                {/* Local tile */}
                <VideoTile
                  stream={localStream}
                  username={user?.username ?? ''}
                  userId={user?.id ?? ''}
                  isLocal
                  isMuted={!mediaState.isAudioEnabled}
                  isVideoOff={!mediaState.isVideoEnabled}
                  onClick={() => setPinnedUser(user?.id ?? null)}
                />
                {/* Remote tiles */}
                {allPeers.map((p) => (
                  <VideoTile
                    key={p.userId}
                    stream={p.stream}
                    username={p.username}
                    userId={p.userId}
                    audioLevel={p.audioLevel}
                    onClick={() => setPinnedUser(p.userId)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* ── Side panels ───────────────────────────────────────── */}
        <AnimatePresence mode="popLayout">
          {isChatOpen && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-40 w-full sm:w-80 sm:relative sm:z-auto sm:inset-auto glass border-l border-border/40 flex flex-col shadow-2xl sm:shadow-none"
            >
              <ChatPanel
                socket={socket}
                roomId={roomId ?? ''}
                messages={messages}
                onClose={toggleChat}
              />
            </motion.div>
          )}
          {isParticipantsOpen && (
            <motion.div
              key="participants"
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-40 w-full sm:w-72 sm:relative sm:z-auto sm:inset-auto glass border-l border-border/40 flex flex-col shadow-2xl sm:shadow-none"
            >
              <ParticipantsPanel
                localUser={user}
                participants={participants}
                onClose={toggleParticipants}
              />
            </motion.div>
          )}
          {isFilesOpen && (
            <motion.div
              key="files"
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-40 w-full sm:w-80 sm:relative sm:z-auto sm:inset-auto glass border-l border-border/40 flex flex-col shadow-2xl sm:shadow-none"
            >
              <FilesPanel
                socket={socket}
                roomId={roomId ?? ''}
                files={files}
                onClose={toggleFiles}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Control bar ───────────────────────────────────────── */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30
                       flex items-center gap-1.5 sm:gap-2 glass rounded-2xl px-2.5 sm:px-4 py-2.5 sm:py-3
                       border border-border/40 shadow-card max-w-[96vw] overflow-x-auto no-scrollbar"
          >
            <ControlButton
              onClick={toggleAudio}
              icon={<Mic size={20} />}
              activeIcon={<MicOff size={20} className="text-destructive" />}
              label={mediaState.isAudioEnabled ? 'Mute microphone' : 'Unmute microphone'}
              isActive={!mediaState.isAudioEnabled}
              tooltip={`${mediaState.isAudioEnabled ? 'Mute' : 'Unmute'} (M)`}
            />
            <ControlButton
              onClick={toggleVideo}
              icon={<Video size={20} />}
              activeIcon={<VideoOff size={20} className="text-destructive" />}
              label={mediaState.isVideoEnabled ? 'Stop camera' : 'Start camera'}
              isActive={!mediaState.isVideoEnabled}
              tooltip={`${mediaState.isVideoEnabled ? 'Stop' : 'Start'} camera (V)`}
            />
            <ControlButton
              onClick={mediaState.isScreenSharing ? stopScreenShare : startScreenShare}
              icon={<Monitor size={20} />}
              activeIcon={<MonitorOff size={20} className="text-primary" />}
              label={mediaState.isScreenSharing ? 'Stop sharing' : 'Share screen'}
              isActive={mediaState.isScreenSharing}
              tooltip={mediaState.isScreenSharing ? 'Stop sharing' : 'Share screen'}
            />

            <div className="w-px h-8 bg-border/50 mx-1" />

            <ControlButton
              onClick={toggleChat}
              icon={<MessageSquare size={20} />}
              label="Toggle chat"
              isActive={isChatOpen}
              tooltip="Chat"
              badge={unreadChatCount}
            />
            <ControlButton
              onClick={toggleParticipants}
              icon={<Users size={20} />}
              label="Toggle participants"
              isActive={isParticipantsOpen}
              tooltip="Participants"
            />
            <ControlButton
              onClick={toggleFiles}
              icon={<Files size={20} />}
              label="Toggle files"
              isActive={isFilesOpen}
              tooltip="Files"
              badge={unreadFilesCount}
            />
            <ControlButton
              onClick={() => setIsWhiteboardOpen((v) => !v)}
              icon={<Pen size={20} />}
              label="Toggle whiteboard"
              isActive={isWhiteboardOpen}
              tooltip="Whiteboard"
            />

            <div className="w-px h-8 bg-border/50 mx-1" />

            {/* Leave button */}
                        <button
              onClick={handleLeave}
              className="control-btn danger bg-destructive text-destructive-foreground
                         hover:bg-destructive/90 px-5 rounded-xl gap-2 w-auto"
              aria-label="Leave meeting"
            >
              <Phone size={18} className="rotate-[135deg]" />
              <span className="text-sm font-medium">Leave</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Whiteboard Overlay ─────────────────────────────────── */}
      <AnimatePresence>
        {isWhiteboardOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#070d1a]"
          >
            <WhiteboardPage onClose={() => setIsWhiteboardOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
