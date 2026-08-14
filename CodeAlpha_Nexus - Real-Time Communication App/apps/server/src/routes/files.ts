import { Router, type Response, type IRouter } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { nanoid } from 'nanoid';
import { File } from '../models/File';
import { authMiddleware, type AuthRequest } from '../middleware/auth';
import { apiLimiter } from '../middleware/rateLimiter';
import { encrypt, decrypt } from '../utils/encryption';
import { ApiError } from '../middleware/errorHandler';

export const fileRouter: IRouter = Router();

// ── Storage provider abstraction ─────────────────────────────
const UPLOAD_DIR = process.env['LOCAL_UPLOAD_DIR'] ?? './uploads';
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Use memory storage — we encrypt before writing to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

fileRouter.use(authMiddleware);
fileRouter.use(apiLimiter);

// ── POST /api/files/upload ───────────────────────────────────
fileRouter.post('/upload', upload.single('file'), async (req: AuthRequest, res: Response, next) => {
  try {
    if (!req.file) throw new ApiError(400, 'No file provided');
    const { roomId } = req.body as { roomId?: string };
    if (!roomId) throw new ApiError(400, 'roomId is required');

    // Encrypt file data
    const { encryptedData, iv, authTag } = encrypt(req.file.buffer);

    // Write encrypted file to disk
    const filename = `${nanoid()}.enc`;
    const storagePath = path.join(UPLOAD_DIR, filename);
    fs.writeFileSync(storagePath, encryptedData);

    const expiryHours = parseInt(process.env['FILE_EXPIRY_HOURS'] ?? '1', 10);
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

    const fileDoc = new File({
      filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user!.userId,
      roomId,
      storagePath,
      encryptionIV: iv,
      authTag,
      expiresAt,
    });
    await fileDoc.save();

    const filePayload = {
      id: String(fileDoc._id),
      originalName: fileDoc.originalName,
      mimeType: fileDoc.mimeType,
      size: fileDoc.size,
      uploaderUsername: req.user!.username,
      roomId: fileDoc.roomId,
      downloadUrl: `/api/files/${fileDoc._id}/download`,
      expiresAt: fileDoc.expiresAt.toISOString(),
      uploadedAt: (fileDoc.createdAt || new Date()).toISOString(),
    };

    // Broadcast file:shared and chat:message via Socket.io if available
    const io = req.app.get('io');
    if (io) {
      io.to(roomId).emit('file:shared', filePayload);
      io.to(roomId).emit('chat:message', {
        id: nanoid(),
        roomId,
        senderId: req.user!.userId,
        senderUsername: req.user!.username,
        content: `Shared file: ${fileDoc.originalName}`,
        type: 'file',
        timestamp: new Date().toISOString(),
        fileId: String(fileDoc._id),
        fileDetails: filePayload,
      });
    }

    res.status(201).json({ file: filePayload });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/files/:id/download ──────────────────────────────
fileRouter.get('/:id/download', async (req: AuthRequest, res: Response, next) => {
  try {
    const fileDoc = await File.findById(req.params['id']);
    if (!fileDoc) throw new ApiError(404, 'File not found or expired');
    if (fileDoc.expiresAt < new Date()) throw new ApiError(410, 'File has expired');

    if (!fs.existsSync(fileDoc.storagePath)) {
      throw new ApiError(404, 'File content not found on server disk');
    }

    const encryptedData = fs.readFileSync(fileDoc.storagePath);
    const decryptedData = decrypt(encryptedData, fileDoc.encryptionIV, fileDoc.authTag);

    res.setHeader('Content-Type', fileDoc.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(fileDoc.originalName)}"`
    );
    res.send(decryptedData);
  } catch (err) {
    next(err);
  }
});

// ── GET /api/files/room/:roomId ──────────────────────────────
fileRouter.get('/room/:roomId', async (req: AuthRequest, res: Response, next) => {
  try {
    const files = await File.find({
      roomId: req.params['roomId'],
      expiresAt: { $gt: new Date() },
    })
      .populate('uploadedBy', 'username')
      .sort({ createdAt: -1 });

    res.json({
      files: files.map((f) => ({
        id: String(f._id),
        originalName: f.originalName,
        mimeType: f.mimeType,
        size: f.size,
        roomId: f.roomId,
        downloadUrl: `/api/files/${f._id}/download`,
        expiresAt: f.expiresAt.toISOString(),
        uploadedAt: f.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    next(err);
  }
});
