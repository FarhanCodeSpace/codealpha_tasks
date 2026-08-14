import { Router, type Response, type IRouter } from 'express';
import { nanoid } from 'nanoid';
import { Room } from '../models/Room';
import { authMiddleware, type AuthRequest } from '../middleware/auth';
import { apiLimiter } from '../middleware/rateLimiter';
import { createRoomSchema, joinRoomSchema } from '../utils/validation';
import { ApiError } from '../middleware/errorHandler';

export const roomRouter: IRouter = Router();

// All room routes require auth
roomRouter.use(authMiddleware);
roomRouter.use(apiLimiter);

// ── POST /api/rooms/create ───────────────────────────────────
roomRouter.post('/create', async (req: AuthRequest, res: Response, next) => {
  try {
    const { name } = createRoomSchema.parse(req.body);

    // Generate unique 6-char code (uppercase)
    let code: string;
    let attempts = 0;
    do {
      code = nanoid(6).toUpperCase();
      attempts++;
      if (attempts > 10) throw new ApiError(500, 'Could not generate unique room code');
    } while (await Room.exists({ code }));

    const room = new Room({
      name,
      code,
      createdBy: req.user!.userId,
      participants: [req.user!.userId],
      status: 'waiting',
    });
    await room.save();

    res.status(201).json({ room: room.toJSON() });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/rooms/join ─────────────────────────────────────
roomRouter.post('/join', async (req: AuthRequest, res: Response, next) => {
  try {
    const { code } = joinRoomSchema.parse(req.body);
    const room = await Room.findOne({ code, status: { $ne: 'ended' } });
    if (!room) throw new ApiError(404, 'Room not found or has ended');

    res.json({ room: room.toJSON() });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/rooms/:id ───────────────────────────────────────
roomRouter.get('/:id', async (req: AuthRequest, res: Response, next) => {
  try {
    const room = await Room.findById(req.params['id']);
    if (!room) throw new ApiError(404, 'Room not found');
    res.json({ room: room.toJSON() });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/rooms (user's recent rooms) ────────────────────
roomRouter.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    const rooms = await Room.find({
      $or: [
        { createdBy: req.user!.userId },
        { participants: req.user!.userId },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ rooms: rooms.map((r) => r.toJSON()) });
  } catch (err) {
    next(err);
  }
});
