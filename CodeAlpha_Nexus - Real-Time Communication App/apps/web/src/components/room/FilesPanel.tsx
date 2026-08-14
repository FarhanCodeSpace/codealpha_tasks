import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Download, FileText, Image, Film, Archive } from 'lucide-react';
import type { Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents, SharedFile } from '@nexus/shared-types';
import { api, downloadSharedFile } from '@/lib/api';
import { useRoomStore } from '@/stores/roomStore';
import { formatBytes } from '@/lib/utils';
import { toast } from 'sonner';

interface FilesPanelProps {
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
  roomId: string;
  files: SharedFile[];
  onClose: () => void;
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return <Image size={16} />;
  if (mimeType.startsWith('video/')) return <Film size={16} />;
  if (mimeType.includes('zip') || mimeType.includes('tar') || mimeType.includes('gzip'))
    return <Archive size={16} />;
  return <FileText size={16} />;
}

export function FilesPanel({ socket: _socket, roomId, files, onClose }: FilesPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const uploadFile = async (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large (max 50MB)');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('roomId', roomId);

    setUploadProgress(0);
    try {
      const res = await api.post<{ file: SharedFile }>('/files/upload', formData, {
        onUploadProgress: (e) => {
          if (e.total) {
            setUploadProgress(Math.round((e.loaded / e.total) * 90));
          }
        },
      });
      if (res.data?.file) {
        useRoomStore.getState().addFile(res.data.file);
      }
      setUploadProgress(100);
      toast.success(`${file.name} uploaded`);
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'File upload failed';
      toast.error(errorMessage);
    } finally {
      setTimeout(() => setUploadProgress(null), 1500);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <h2 className="text-sm font-semibold text-foreground">Files</h2>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Close files">
          <X size={16} />
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`m-3 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
                    transition-all duration-200
                    ${isDragging
                      ? 'border-primary bg-primary/10'
                      : 'border-border/40 hover:border-primary/50 hover:bg-surface-2'
                    }`}
      >
        <Upload size={20} className="mx-auto mb-2 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">
          Drop files here or <span className="text-primary">browse</span>
        </p>
        <p className="text-2xs text-muted-foreground mt-1">Max 50MB · AES-256 encrypted</p>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadFile(file);
            e.target.value = '';
          }}
        />
      </div>

      {/* Upload progress */}
      <AnimatePresence>
        {uploadProgress !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-3 mb-2"
          >
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Uploading…</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {files.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No files shared yet.</p>
          </div>
        )}
        <AnimatePresence>
          {files.map((file) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center gap-3 p-3 rounded-lg bg-surface-2 hover:bg-surface-3 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                {getFileIcon(file.mimeType)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{file.originalName}</p>
                <p className="text-2xs text-muted-foreground">{formatBytes(file.size)} · {file.uploaderUsername}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  downloadSharedFile(file.downloadUrl, file.originalName);
                }}
                className="flex-shrink-0 text-muted-foreground hover:text-primary transition-colors p-1.5 rounded-md hover:bg-primary/10"
                aria-label={`Download ${file.originalName}`}
                title="Download file"
              >
                <Download size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
