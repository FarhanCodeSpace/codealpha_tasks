import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Send, Paperclip, Download, FileText } from 'lucide-react';
import type { Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents, ChatMessage } from '@nexus/shared-types';
import { useAuthStore } from '@/stores/authStore';
import { useRoomStore } from '@/stores/roomStore';
import { Avatar } from '@/components/ui/Avatar';
import { api, downloadSharedFile } from '@/lib/api';
import { formatBytes, cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ChatPanelProps {
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
  roomId: string;
  messages: ChatMessage[];
  onClose: () => void;
}

export function ChatPanel({ socket, roomId, messages, onClose }: ChatPanelProps) {
  const { user } = useAuthStore();
  const [input, setInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;
    socket.emit('chat:send', { roomId, content: input.trim() });
    setInput('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large (max 50MB)');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('roomId', roomId);

    setIsUploading(true);
    try {
      const res = await api.post<{ file: import('@nexus/shared-types').SharedFile }>('/files/upload', formData);
      if (res.data?.file) {
        useRoomStore.getState().addFile(res.data.file);
      }
      toast.success(`${file.name} shared to chat`);
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'File upload failed';
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background/60 backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border/40">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">In-Meeting Chat</h2>
          <span className="text-2xs font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
            {messages.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-2 transition-colors"
          aria-label="Close chat"
        >
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 && (
          <div className="text-center py-12 px-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
              <Send size={20} />
            </div>
            <p className="text-sm font-medium text-foreground">No messages yet</p>
            <p className="text-xs text-muted-foreground mt-1">Send a message or attach a file to start the conversation.</p>
          </div>
        )}
        {messages.map((msg) => {
          const isOwn = msg.senderId === user?.id;
          const isFile = msg.type === 'file' || !!msg.fileDetails;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-2.5', isOwn && 'flex-row-reverse')}
            >
              {!isOwn && (
                <Avatar username={msg.senderUsername} size="xs" className="flex-shrink-0 mt-1" />
              )}
              <div className={cn('max-w-[82%] space-y-1', isOwn && 'items-end flex flex-col')}>
                {!isOwn && (
                  <p className="text-[11px] font-medium text-muted-foreground px-1">{msg.senderUsername}</p>
                )}
                {isFile && msg.fileDetails ? (
                  <div
                    className={cn(
                      'p-3 rounded-2xl border text-sm shadow-sm transition-colors',
                      isOwn
                        ? 'bg-primary/15 border-primary/30 text-foreground'
                        : 'bg-surface-2 border-border/40 text-foreground'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 shadow-inner">
                        <FileText size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate text-foreground">{msg.fileDetails.originalName}</p>
                        <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{formatBytes(msg.fileDetails.size)}</p>
                      </div>
                      <button
                        onClick={() => msg.fileDetails && downloadSharedFile(msg.fileDetails.downloadUrl, msg.fileDetails.originalName)}
                        className="w-8 h-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center transition-transform hover:scale-105 flex-shrink-0 shadow-sm"
                        title="Download file"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={cn(
                      'px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm',
                      isOwn
                        ? 'bg-primary text-primary-foreground rounded-tr-xs'
                        : 'bg-surface-2 text-foreground border border-border/30 rounded-tl-xs'
                    )}
                  >
                    {msg.content}
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground px-1 font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Section */}
      <form onSubmit={sendMessage} className="p-3 border-t border-border/40 bg-surface-1/40">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileUpload}
        />
        <div className="relative flex items-end gap-2 p-1.5 rounded-2xl glass border border-border/50 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors flex-shrink-0 mb-0.5"
            aria-label="Attach file"
            title="Attach file (Max 50MB)"
          >
            {isUploading ? (
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <Paperclip size={18} />
            )}
          </button>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(e as unknown as React.FormEvent);
              }
            }}
            placeholder="Type a message…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground border-none outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 resize-none py-2 px-1 min-h-[38px] max-h-[120px] scrollbar-thin shadow-none"
            rows={1}
            maxLength={2000}
          />

          <button
            type="submit"
            disabled={!input.trim()}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 transition-all flex-shrink-0 mb-0.5 shadow-sm"
            aria-label="Send message"
            title="Send message"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-[10px] text-muted-foreground/70 text-center mt-1.5 font-mono">
          Enter to send · Shift + Enter for new line
        </p>
      </form>
    </div>
  );
}
