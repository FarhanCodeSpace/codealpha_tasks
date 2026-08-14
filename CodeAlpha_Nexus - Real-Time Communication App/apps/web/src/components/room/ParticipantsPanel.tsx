import { X, Mic, MicOff, Video, VideoOff, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { RoomParticipant, User } from '@nexus/shared-types';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/utils';

interface ParticipantsPanelProps {
  localUser: User | null;
  participants: RoomParticipant[];
  onClose: () => void;
}

function ParticipantRow({
  username,
  userId,
  avatarUrl,
  isAudioMuted,
  isVideoOff,
  isScreenSharing,
  isSpeaking,
  isLocal = false,
}: Partial<RoomParticipant> & { username: string; userId: string; isLocal?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2 transition-colors',
        isSpeaking && 'bg-primary/5'
      )}
    >
      <div className="relative">
        <Avatar username={username} userId={userId} avatarUrl={avatarUrl} size="sm" />
        {isSpeaking && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-speaking border-2 border-background" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {username}
          {isLocal && <span className="text-muted-foreground text-xs font-normal ml-1">(you)</span>}
        </p>
      </div>
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {isAudioMuted && <MicOff size={13} className="text-destructive" />}
        {isVideoOff && <VideoOff size={13} />}
        {isScreenSharing && <Monitor size={13} className="text-primary" />}
      </div>
    </motion.div>
  );
}

export function ParticipantsPanel({ localUser, participants, onClose }: ParticipantsPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <h2 className="text-sm font-semibold text-foreground">
          Participants ({participants.length + 1})
        </h2>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Close participants">
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {/* Local user first */}
        {localUser && (
          <ParticipantRow
            username={localUser.username}
            userId={localUser.id}
            avatarUrl={localUser.avatarUrl}
            isLocal
          />
        )}

        <AnimatePresence>
          {participants.map((p) => (
            <ParticipantRow key={p.userId} {...p} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
