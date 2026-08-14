import mongoose, { Schema, Document } from 'mongoose';

export interface IFile extends Document {
  filename: string;       // UUID-based storage name
  originalName: string;   // original filename from user
  mimeType: string;
  size: number;
  uploadedBy: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  storagePath: string;    // path on disk (or S3 key)
  encryptionIV: string;   // base64-encoded AES-GCM IV
  authTag: string;        // base64-encoded AES-GCM auth tag
  expiresAt: Date;
  createdAt: Date;
}

const fileSchema = new Schema<IFile>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
    storagePath: { type: String, required: true },
    encryptionIV: { type: String, required: true },
    authTag: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: true,
  }
);

// Auto-delete expired files index
fileSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

fileSchema.set('toJSON', {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.storagePath;   // never expose storage internals
    delete ret.encryptionIV;
    delete ret.authTag;
    return ret;
  },
});

export const File = mongoose.model<IFile>('File', fileSchema);
