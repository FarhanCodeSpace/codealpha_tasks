// ============================================================
// File sharing types
// ============================================================

export interface SharedFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number; // bytes
  uploadedBy: string; // userId
  uploaderUsername: string;
  roomId: string;
  downloadUrl: string; // signed/temporary URL
  expiresAt: string; // ISO date string
  uploadedAt: string;
}

export interface FileUploadProgress {
  fileId: string;
  filename: string;
  progress: number; // 0–100
  status: 'uploading' | 'encrypting' | 'done' | 'error';
  error?: string;
}
