# Nexus — Real-Time Video Conferencing & Collaboration Platform

> **CodeAlpha Full-Stack Development Internship · Task 4**  
> A production-grade, portfolio-quality video conferencing, real-time messaging, and interactive whiteboard platform.

[![Tech Stack](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://reactjs.org)
[![Tech Stack](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)](https://nodejs.org)
[![Tech Stack](https://img.shields.io/badge/WebRTC-Peer--to--Peer-orange)](https://webrtc.org)
[![Tech Stack](https://img.shields.io/badge/Socket.io-4-black?logo=socket.io)](https://socket.io)
[![Tech Stack](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb)](https://mongodb.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript)](https://www.typescriptlang.org)

---

## 📦 Workspace Packages

Nexus is structured as a pnpm monorepo consisting of modular microservices:

| Package | Path | Description |
|---|---|---|
| 🌐 **`@nexus/web`** | [`apps/web`](apps/web/README.md) | Single-page React 18 + Vite frontend with Tailwind CSS, WebRTC video grid, and Konva.js whiteboard canvas |
| ⚡ **`@nexus/server`** | [`apps/server`](apps/server/README.md) | Express + Socket.io backend providing WebRTC signaling, chat broadcasting, JWT auth, & AES-256 encrypted file storage |
| 🧩 **`@nexus/shared-types`** | [`packages/shared-types`](packages/shared-types) | Shared TypeScript interfaces, Socket event payload types, and API schemas |

---

## 🚀 Key Features

| Feature | Description | Status |
|---|---|---|
| **Multi-User Video Calling** | WebRTC mesh network with active speaker detection, pin-to-focus, & audio level meters | ✅ |
| **Screen Sharing** | Ultra-low latency screen broadcast integrated directly into the meeting video grid | ✅ |
| **Visual In-Meeting Chat** | Polished floating chat bar, auto-resizing text area, Shift+Enter support, & user avatars | ✅ |
| **Encrypted Shared Vault** | Drag-and-drop file transfers with AES-256-GCM encryption & instant download links | ✅ |
| **Collaborative Whiteboard** | Real-time multi-user freehand drawing, shapes, color palettes, undo, & PNG export | ✅ |
| **Mobile Responsiveness** | End-to-end responsive design with drawer overlays, touch-friendly controls, & flexible grids | ✅ |
| **Executive Dashboard** | Real-time metrics overview, meeting creation, activity audit logs, & security specs | ✅ |
| **Enterprise Security** | DTLS-SRTP media streams, JWT token rotation, bcrypt auth, & AES-256 file encryption | ✅ |

---

## 🏗 Architecture

```mermaid
graph TB
    subgraph "Frontend (React 18 + Vite + Tailwind CSS)"
        A[Landing Page] --> B[Auth Pages]
        B --> C[Executive Dashboard]
        C --> D[Meeting Room]
        D --> E[Interactive Whiteboard]
        D --> F[Polished Chat Panel]
        D --> G[Shared Files Vault]
    end

    subgraph "Backend (Node.js + Express)"
        H[REST API] --> I[Auth Routes]
        H --> J[Room Routes]
        H --> K[File Upload Routes]
        L[Socket.io Server] --> M[Room Signaling]
        L --> N[P2P WebRTC Relay]
        L --> O[Chat Stream]
        L --> P[Whiteboard Sync]
    end

    subgraph "Data & Media Storage"
        Q[(MongoDB)]
        R[/Encrypted Disk Storage/]
        S[WebRTC P2P Mesh\nDTLS-SRTP encrypted]
    end

    D <-->|Socket.io| L
    D <-->|WebRTC offer/answer/ICE| N
    D <-->|P2P Media| S
    H --> Q
    K --> R
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | **React 18** + TypeScript + Vite |
| Styling | **Tailwind CSS** + Custom Design Tokens + Glassmorphism |
| Animations | **Framer Motion** |
| State Management | **Zustand** |
| Real-time Transport | **Socket.io** (signaling, instant chat, whiteboard stream) |
| Video/Audio | **WebRTC** (`RTCPeerConnection` mesh) |
| Canvas Engine | **Konva.js / React-Konva** (multi-user collaborative whiteboard) |
| Backend | **Node.js + Express.js** |
| Database | **MongoDB + Mongoose** |
| Security | **JWT** + **bcrypt** (12 rounds) + **AES-256-GCM** encryption at rest |

---

## 🐳 Docker Deployment & Updating Changes

### Initial Launch with Docker Compose
To build and start all services (Frontend, Backend, and MongoDB) in the background:

```bash
docker-compose up -d --build
```

- **Web Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000`
- **MongoDB**: `localhost:27017`

---

### How to Apply & Update Code Changes in Docker

Whenever you make updates to the codebase (such as UI changes, backend API updates, or styling), rebuild the containers using one of the following methods:

#### Method 1: Rebuild & Restart All Services (Recommended)
This forces Docker to re-compile the frontend assets and backend TS code:
```bash
docker-compose up -d --build
```

#### Method 2: Rebuild Only a Specific Service
If you only modified the **Frontend** ([`apps/web`](apps/web/README.md)):
```bash
docker-compose up -d --build web
```

If you only modified the **Backend** ([`apps/server`](apps/server/README.md)):
```bash
docker-compose up -d --build server
```

#### Method 3: Clean Reset & Rebuild
If you want to clear stopped containers and do a fresh rebuild:
```bash
docker-compose down
docker-compose up -d --build
```

#### View Container Logs
To inspect live logs from running containers:
```bash
# View all logs
docker-compose logs -f

# View frontend logs
docker-compose logs -f web

# View server logs
docker-compose logs -f server
```

---

## 🧪 Step-by-Step Testing Procedures

Follow these step-by-step instructions to verify and test the application end-to-end:

### Step 1: Environment Setup & Launch
1. Ensure Node.js (≥18) and pnpm are installed.
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Run automated type-checks, builds, and unit tests:
   ```bash
   pnpm build
   pnpm test
   ```
4. Start the application development servers:
   ```bash
   pnpm dev
   ```
5. Verify server output:
   - Frontend web server running on `http://localhost:5173`
   - Backend API server running on `http://localhost:4000`

---

### Step 2: User Authentication Testing
1. Open `http://localhost:5173` in your web browser.
2. Click **Get Started** or **Sign Up**.
3. Create a test account (e.g. `Username: Alex`, `Email: alex@example.com`, `Password: Password123!`).
4. Verify successful redirection to the **Dashboard**.
5. Test sign out and log back in to ensure JWT authentication token persistence.

---

### Step 3: Executive Dashboard & Room Creation
1. On the **Dashboard**:
   - Check the executive welcome banner greeting and live metrics (Total Meetings, Active Sessions, Shared Files, Security Protocol).
   - Switch between tabs: **Meetings & Rooms**, **Activity Audit Log**, **Shared Files Vault**, and **Security & Infrastructure**.
2. Click **New Meeting**, enter a meeting title (e.g., `Design Review`), and submit.
3. Verify instant room creation and note the 6-character room code (e.g., `ABC123`).

---

### Step 4: Multi-Participant Video Call & Controls
1. Copy the room URL or room code.
2. Open an **Incognito Browser Window** or a second browser tab, log in as a second user (e.g. `User: Jordan`), and join using the 6-character room code.
3. **Verify Video & Audio Grid**:
   - Both user tiles appear side-by-side in the responsive video grid.
   - Test muting microphone (`M` key or Mic icon).
   - Test toggling camera (`V` key or Camera icon).
   - Test screen sharing by clicking the **Screen Share** button.

---

### Step 5: Visual In-Meeting Chat & File Attachment Testing
1. Click the **Chat** icon in the meeting control bar to open the side panel.
2. Observe the polished floating glass input bar with integrated attachment button.
3. Type a message and press **Enter** (or Shift+Enter for newlines). Verify real-time message delivery across both participant windows.
4. Click the **Paperclip Attachment** icon, select a file (e.g. PDF/Image/Text), and send.
5. Verify the file preview card appears with file size badge and click **Download** to test file downloading.

---

### Step 6: Collaborative Whiteboard Sync Testing
1. Click the **Whiteboard (Pen icon)** button in the floating control bar.
2. Draw freehand shapes using different color swatches and stroke widths.
3. Move your mouse cursor and observe real-time cursor sync on the second participant's screen.
4. Test tool options: Freehand, Rectangle, Circle, Eraser, Undo, and Export PNG.

---

### Step 7: Mobile Responsiveness Verification
1. Open **Browser Developer Tools** (F12) and toggle **Device Mode** (or press Ctrl+Shift+M).
2. Select target mobile viewports (e.g., **iPhone 14** / 375px or **Pixel 7** / 412px).
3. **Verify Responsive Layouts**:
   - Dashboard scales into a clean 1-column layout without horizontal scrollbars.
   - Side panels (Chat, Participants, Files) open as full-screen drawer overlays with close buttons.
   - Whiteboard toolbar wraps gracefully with touch scrolling support.
   - Video controls bar stays centered and touch-accessible.

---

## 🔐 Security & Data Protection

- **Passwords**: Hashed with **bcrypt** (12 salt rounds)
- **Token Security**: Short-lived JWT access tokens + HTTP-only refresh tokens
- **Media Streams**: Native WebRTC **DTLS-SRTP** end-to-end encryption
- **Payload Encryption**: **AES-256-GCM** symmetric encryption for files at rest
- **API Guard**: Helmet headers, CORS policies, rate limiting, and Zod schema validation

---

## 📄 License

Distributed under the MIT License. Built for the CodeAlpha Full-Stack Development Internship (Task 4).
