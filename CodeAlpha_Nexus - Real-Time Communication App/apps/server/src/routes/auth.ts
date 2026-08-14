import { Router, type Response, type IRouter } from 'express';
import { User } from '../models/User';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt';
import { signupSchema, loginSchema, updateProfileSchema } from '../utils/validation';
import { authMiddleware, type AuthRequest } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import { ApiError } from '../middleware/errorHandler';

export const authRouter: IRouter = Router();

// ── POST /api/auth/signup ────────────────────────────────────
authRouter.post('/signup', authLimiter, async (req, res: Response, next) => {
  try {
    const { username, email, password } = signupSchema.parse(req.body);

    const existing = await User.findOne({ email });
    if (existing) throw new ApiError(409, 'Email already in use');

    const user = new User({ username, email, passwordHash: password });
    await user.save();

    const payload = { userId: String(user._id), username, email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({ user: user.toJSON(), accessToken });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/login ─────────────────────────────────────
authRouter.post('/login', authLimiter, async (req, res: Response, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await User.findOne({ email });
    if (!user) throw new ApiError(401, 'Invalid email or password');

    const valid = await user.comparePassword(password);
    if (!valid) throw new ApiError(401, 'Invalid email or password');

    const payload = {
      userId: String(user._id),
      username: user.username,
      email: user.email,
    };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ user: user.toJSON(), accessToken });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/refresh ───────────────────────────────────
authRouter.post('/refresh', async (req, res: Response, next) => {
  try {
    const token = req.cookies['refreshToken'] as string | undefined;
    if (!token) throw new ApiError(401, 'Refresh token required');

    const payload = verifyRefreshToken(token);
    const user = await User.findById(payload.userId);
    if (!user || user.refreshToken !== token) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const newPayload = {
      userId: String(user._id),
      username: user.username,
      email: user.email,
    };
    const accessToken = signAccessToken(newPayload);
    const refreshToken = signRefreshToken(newPayload);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/logout ────────────────────────────────────
authRouter.post('/logout', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    await User.findByIdAndUpdate(req.user!.userId, { refreshToken: null });
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/auth/me ─────────────────────────────────────────
authRouter.get('/me', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/auth/profile ────────────────────────────────────
authRouter.put('/profile', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const updates = updateProfileSchema.parse(req.body);
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
});
