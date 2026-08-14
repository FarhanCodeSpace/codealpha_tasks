export interface SharedFile {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    uploadedBy: string;
    uploaderUsername: string;
    roomId: string;
    downloadUrl: string;
    expiresAt: string;
    uploadedAt: string;
}
export interface FileUploadProgress {
    fileId: string;
    filename: string;
    progress: number;
    status: 'uploading' | 'encrypting' | 'done' | 'error';
    error?: string;
}
//# sourceMappingURL=file.d.ts.map