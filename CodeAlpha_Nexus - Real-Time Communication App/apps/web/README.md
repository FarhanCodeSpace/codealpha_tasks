# 🌐 Nexus Web Client (`@nexus/web`)

> **React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + WebRTC + Socket.io**  
> Premium frontend web application for the Nexus Real-Time Video Conferencing & Collaboration Platform.

---

## 📸 Overview

`@nexus/web` is the single-page web application (SPA) powering the Nexus platform. It provides an enterprise-grade user interface for multi-user WebRTC video conferencing, interactive canvas whiteboard collaboration, visual floating chat, encrypted file sharing vault, and executive dashboard metrics.

---

## ✨ Feature Breakdown

| Feature | Capabilities |
|---|---|
| **Multi-User Video Grid** | Dynamic grid scaling, WebRTC mesh network (`RTCPeerConnection`), active speaker indicators, audio level meters, pin-to-focus stream view. |
| **Interactive Whiteboard** | Collaborative canvas (`Konva.js` / `react-konva`), freehand drawing, shapes (rectangle, circle), custom color swatches, adjustable stroke widths, eraser, undo stack, PNG export. |
| **Visual In-Meeting Chat** | Floating glassmorphic chat overlay, auto-resizing text field, Shift+Enter multi-line support, real-time Socket.io message broadcasting, file attachment previews. |
| **Shared Vault Panel** | Drag-and-drop file uploader, file size indicators, encrypted file storage links, instant downloads. |
| **Executive Dashboard** | Real-time platform metrics, instant meeting room generation with unique codes, activity audit logs, and security specification tabs. |
| **Responsive Design** | Fully mobile-optimized interface with full-screen drawer overlays, touch-friendly whiteboard canvas, and scalable video grids. |

---

## 📁 Package Structure

```
apps/web/
├── public/                # Static public assets & favicon
├── src/
│   ├── components/        # Reusable UI & Feature Components
│   │   ├── auth/          # Login, Register, Protected Route Wrappers
│   │   ├── layout/        # Navbar, Footer, Sidebar, Header Layouts
│   │   ├── room/          # ChatPanel, FilesPanel, ParticipantsPanel
│   │   └── ui/            # Radix UI primitives, Buttons, Dialogs, Toasts
│   ├── hooks/             # Custom React Hooks (useWebRTC, useSocket, useAuth)
│   ├── lib/               # Utility functions, Axios client, socket instance
│   ├── pages/             # Application Page Views
│   │   ├── auth/          # LoginPage, RegisterPage
│   │   ├── DashboardPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── RoomPage.tsx
│   │   └── WhiteboardPage.tsx
│   ├── stores/            # Zustand State Management Stores (authStore, roomStore, chatStore)
│   ├── App.css            # Component-specific styles
│   ├── App.tsx            # Root App Routing Configuration
│   ├── index.css          # Tailwind CSS directives & global custom theme tokens
│   └── main.tsx           # Application Entry point
├── Dockerfile             # Multi-stage Nginx production container
├── nginx.conf             # Nginx reverse proxy configuration for Vite SPA
├── package.json           # Scripts & Dependencies
├── tailwind.config.js     # Tailwind CSS design system configuration
└── vite.config.ts         # Vite build bundler configuration
```

---

## ⚙️ Environment Variables

Create a `.env` file in `apps/web/` or rely on workspace environment settings:

```env
# TURN / STUN Traversal Credentials (Optional for production NAT traversal)
VITE_STUN_URL=stun:stun.l.google.com:19302
VITE_TURN_URL=turn:global.relay.metered.ca:80
VITE_TURN_USERNAME=your_turn_username
VITE_TURN_CREDENTIAL=your_turn_credential
```

---

## 🚀 Development & Available Scripts

In the repository root or directly inside `apps/web`:

```bash
# Start local development server with Hot Module Replacement (HMR)
pnpm dev

# Type-check TypeScript code and build production bundle
pnpm build

# Preview production build locally
pnpm preview

# Run ESLint across web source files
pnpm lint

# Clean build output directory
pnpm clean
```

The application will be accessible at `http://localhost:5173`.

---

## 🔒 Security & Performance Features

- **JWT Token Management**: In-memory token storage with automatic rotation.
- **Glassmorphism & Micro-animations**: High-FPS CSS hardware-accelerated transitions via Framer Motion.
- **Canvas Hardware Acceleration**: Rendered using HTML5 Canvas 2D contexts via Konva.js for smooth multi-user cursor & stroke drawing.
