# ⚡ Nexus Backend Server (`@nexus/server`)

> **Node.js + Express + TypeScript + Socket.io + MongoDB + Mongoose + AES-256-GCM**  
> High-performance real-time signaling, messaging, authentication, and encrypted storage server.

---

## 📸 Overview

`@nexus/server` is the backend microservice for the Nexus platform. It provides secure RESTful APIs for user authentication, room management, and file storage, alongside a WebSocket server powered by Socket.io to manage multi-peer WebRTC signaling mesh connections, real-time chat, and whiteboard stroke synchronization.

---

## ✨ Core Responsibilities

- **Authentication & Security**: User sign-up, sign-in, JWT access/refresh token generation & verification, bcrypt password hashing (12 rounds).
- **WebRTC Signaling Relay**: Coordinates `offer`, `answer`, and `ice-candidate` exchange between WebRTC peers.
- **Real-Time Workspace Sync**: Socket.io event dispatching for in-meeting chat and real-time whiteboard canvas rendering.
- **Encrypted Shared Vault**: AES-256-GCM payload encryption for uploaded files stored locally on disk with secure stream downloads.

---

## 📁 Package Structure

```
apps/server/
├── uploads/               # Disk storage directory for AES-256 encrypted file payloads
├── src/
│   ├── middleware/        # Express Middlewares
│   │   ├── auth.ts        # JWT Authentication Guard
│   │   ├── errorHandler.ts# Global Exception & Validation Handler
│   │   └── rateLimiter.ts # Express-rate-limit protection
│   ├── models/            # Mongoose Data Schemas
│   │   ├── File.ts        # Encrypted file metadata model
│   │   ├── Room.ts        # Meeting room model
│   │   └── User.ts        # User credentials & profile model
│   ├── routes/            # REST API Routes
│   │   ├── auth.ts        # Auth endpoints (/api/auth)
│   │   ├── files.ts       # Upload/Download endpoints (/api/files)
│   │   └── rooms.ts       # Room management endpoints (/api/rooms)
│   ├── socket/            # Socket.io Real-Time Handlers
│   │   ├── chatHandler.ts # In-meeting message broadcasting
│   │   ├── roomHandler.ts # Room join/leave & participant state tracking
│   │   ├── signalingHandler.ts # WebRTC offer/answer/ICE relay
│   │   └── whiteboardHandler.ts # Collaborative whiteboard stroke sync
│   ├── utils/             # Helper Utilities
│   │   ├── db.ts          # MongoDB Connection Manager
│   │   ├── encryption.ts  # AES-256-GCM encrypt/decrypt utilities
│   │   ├── jwt.ts         # JWT sign/verify functions
│   │   └── validation.ts  # Zod schema validation helpers
│   ├── index.ts           # Server Entrypoint (Express + HTTP + Socket.io listener)
│   └── socket.ts          # Socket server initializer & middleware
├── Dockerfile             # Node.js alpine production container build
├── package.json           # Scripts & Dependencies
├── tsconfig.json          # TypeScript compiler config
└── vitest.config.ts       # Vitest unit test runner configuration
```

---

## 🔌 REST API Specification

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new account (`username`, `email`, `password`).
- `POST /api/auth/login` — Authenticate user and issue JWT access token.
- `POST /api/auth/logout` — Revoke user session token.
- `GET /api/auth/me` — Fetch currently authenticated user profile.

### Meeting Rooms (`/api/rooms`)
- `POST /api/rooms` — Create a new meeting room (returns 6-character room code).
- `GET /api/rooms/:code` — Validate and fetch room details.
- `GET /api/rooms` — List user's active meeting history.

### Encrypted File Vault (`/api/files`)
- `POST /api/files/upload` — Upload file attachment with AES-256-GCM encryption.
- `GET /api/files/:fileId/download` — Decrypt and stream file download payload.
- `GET /api/files/room/:roomId` — Retrieve list of encrypted files for a room.

---

## 📡 Socket.io Event Specification

| Event Name | Direction | Payload Description |
|---|---|---|
| `join-room` | Client ➔ Server | User metadata and target room code |
| `user-joined` | Server ➔ Client | Broadcasts newly joined peer info |
| `signal` | Bidirectional | WebRTC SDP offer, answer, or ICE candidates |
| `chat-message` | Bidirectional | Real-time chat message content & attachment info |
| `whiteboard-draw` | Bidirectional | Freehand stroke vectors, shapes, colors, or clear canvas command |
| `user-left` | Server ➔ Client | Notifies peers when a participant disconnects |

---

## ⚙️ Environment Configuration

Set up environment variables in `apps/server/.env`:

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/nexus
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
ENCRYPTION_KEY=MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTIzNDU2Nzg5MDE=
STORAGE_PROVIDER=local
LOCAL_UPLOAD_DIR=./uploads
```

---

## 🚀 Available Scripts

In `apps/server` or root monorepo:

```bash
# Start server in watch mode with live hot reloading
pnpm dev

# Compile TypeScript source code into dist/
pnpm build

# Start production compiled server
pnpm start

# Run unit tests with Vitest
pnpm test

# Clean compiled dist folder
pnpm clean
```
