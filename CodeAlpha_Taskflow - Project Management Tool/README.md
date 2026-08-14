<div align="center">

![Taskflow Hero Banner](assets/hero-banner.svg)

<br/>

[![React 18](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.7-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![SQLite / Postgres](https://img.shields.io/badge/Database-SQLite3%20%7C%20Postgres-003B57?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tests](https://img.shields.io/badge/Tests-6%2F6%20Passed-10B981?style=for-the-badge&logo=githubactions&logoColor=white)](TESTING.md)
[![License](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)
[![Author](https://img.shields.io/badge/Author-FarhanCodeSpace-00F0FF?style=for-the-badge&logo=github&logoColor=white)](https://github.com/FarhanCodeSpace)

<br/>

### **⚡ Next-Generation Real-Time Collaborative Workspace & Agile Kanban Engine**
*Designed for ultra-fast performance, buttery-smooth UX, and effortless enterprise team synchronization.*

---

[🚀 Quick Start](#-quick-start--installation) • [✨ Key Features](#-key-features) • [🏗️ System Architecture](#%EF%B8%8F-system-architecture) • [🧪 Testing Suite](#-automated-testing-framework) • [📖 Handover Package](HANDOVER.md)

---

</div>

<br/>

## 🌌 Executive Overview

**Taskflow** is a state-of-the-art, enterprise-grade project management workspace engineered to streamline modern software development, task orchestration, and real-time team collaboration.

Built with a **glassmorphic aesthetic**, custom dynamic micro-animations, and a decoupled client-server architecture, Taskflow delivers instantaneous feedback, zero latency drag-and-drop task movements, and continuous multi-user synchronization.

Whether running locally on a zero-configuration embedded **SQLite 3** engine or scaled across cloud infrastructure with **PostgreSQL**, Taskflow delivers uncompromising speed, reliability, and visual excellence.

---

## ✨ Key Features Matrix

<div align="center">

![Taskflow Feature Grid](assets/features-grid.svg)

</div>

<br/>

### 🎯 Core Capabilities

| Feature | Description | Technology |
| :--- | :--- | :--- |
| ⚡ **Live WebSocket Broadcasts** | Instant multi-user board state updates & live notifications without page refreshes. | `Socket.io` |
| 🖐️ **Fluid Kanban Engine** | Reorder tasks & columns with physics-inspired buttery drag animation. | `@dnd-kit` |
| 📊 **Story Points & Tagging** | Track task complexity, priority levels (*Low, Medium, High, Urg*) & custom tags. | `React 18` + `Tailwind` |
| 💬 **Collaborative Threads** | Real-time task comment feeds with timestamps & user avatar identifiers. | `REST API` + `WebSockets` |
| 🛡️ **JWT Auth & RBAC Security** | Secure token-based sessions with hashed passwords and role-based permissions. | `bcryptjs` + `jsonwebtoken` |
| 🗄️ **Dual Database Layer** | Embedded zero-config SQLite 3 by default, PostgreSQL ready via `.env`. | `Unified DB Layer` |
| 🌗 **Dynamic Light & Dark Themes** | Seamless theme switcher with persistent user preference storage. | `Vanilla CSS` + `Tailwind` |
| 🧼 **Pristine State Maintenance** | Built-in CLI commands to seed evaluation data or execute clean production resets. | `Native Node CLI` |

---

## 🏗️ System Architecture

Taskflow employs a decoupled client-server architecture designed for high throughput and instantaneous client updates.

<div align="center">

![Taskflow Architecture Diagram](assets/architecture-diagram.svg)

</div>

### 🔄 Multi-User Real-Time Synchronization Protocol
1. **Client Event Trigger**: User drags a Kanban task card to a new column on the frontend (`@dnd-kit`).
2. **REST API Persistence**: Frontend fires an asynchronous `PUT /api/tasks/:id/move` request to update database state.
3. **WebSocket Event Emission**: On database write success, the backend emits a `task_moved` WebSocket payload to all clients connected to that project channel (`Socket.io`).
4. **Instant UI Re-render**: Remote clients receive the socket payload and update local state without requiring manual reloads.

---

## 🛠️ Tech Stack & Ecosystem

```
                       ┌────────────────────────────────────────────────────────┐
                       │                   FRONTEND ECOSYSTEM                   │
                       │   React 18  •  Vite 5  •  TailwindCSS  •  @dnd-kit    │
                       └───────────────────────────┬────────────────────────────┘
                                                   │
                                     HTTP / REST   │   WebSockets (WS)
                                                   ▼
                       ┌────────────────────────────────────────────────────────┐
                       │                   BACKEND ENGINE                       │
                       │   Node.js ESM  •  Express.js  •  Socket.io  •  JWT     │
                       └───────────────────────────┬────────────────────────────┘
                                                   │
                                                   ▼
                       ┌────────────────────────────────────────────────────────┐
                       │                   DATABASE LAYER                       │
                       │      SQLite 3 (Embedded)   │   PostgreSQL (Enterprise)  │
                       └────────────────────────────────────────────────────────┘
```

- **Frontend Core**: React 18, Vite 5, Tailwind CSS 3, Lucide Icons, Axios, `@dnd-kit/core`, `@dnd-kit/sortable`.
- **Backend Core**: Node.js (ES Modules), Express.js, Socket.io, `bcryptjs`, `jsonwebtoken`, `cors`.
- **Database Architecture**: SQLite 3 (Default zero-config file db) / PostgreSQL (Production cloud ready).
- **QA & Testing**: Node.js Native Test Runner (`node:test`) + Native Assertions (`node:assert/strict`).

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### 1. Clone & Install Dependencies
Run the 1-step installation command from the repository root:
```bash
# Clone the repository
git clone https://github.com/your-org/project-management-tool.git
cd project-management-tool

# Install all workspace dependencies (root, backend, frontend)
npm run install:all
```

### 2. Environment Setup
Copy the environment template files to configure your local setup:

**Backend Configuration** (`backend/.env`):
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_here
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=
SEED_DEMO_DATA=false
```

**Frontend Configuration** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Database Initialization
Initialize the database tables and prepare your workspace:

```bash
# Reset database to clean pristine state (0 records)
npm run db:reset

# (Optional) Seed sample evaluation data for testing
npm run db:seed
```

### 4. Launch Development Environment
Start both backend and frontend servers simultaneously:

```bash
npm run dev
```

- 🌐 **Frontend SPA**: `http://localhost:5173`
- ⚡ **Backend API**: `http://localhost:5000/api`
- 🩺 **Health Check**: `http://localhost:5000/api/health`

---

## 🧪 Automated Testing Framework

Taskflow features an automated integration test suite utilizing Node.js's native test runner (`node:test`).

### Executing Test Suite
```bash
npm test
```

### Test Coverage Breakdown
```text
TAP version 13
# Using SQLite Database at backend/data/database.sqlite
# Database reset to clean state (all tables emptied).
ok 1 - 1. Database Tables Initialization & Pristine State
ok 2 - 2. User Authentication System - Registration
ok 3 - 3. Password Hashing & Password Match Verification
ok 4 - 4. Project & Kanban Board Management
ok 5 - 5. Task Creation & Kanban Position Management
ok 6 - 6. Real-Time Notification Workflow
1..6
# tests 6
# pass 6
# fail 0
# duration_ms 695ms
```

> 📖 For comprehensive testing guidelines and manual UAT checklists, see [TESTING.md](TESTING.md).

---

## 📁 Repository Structure

```text
├── assets/                       # Custom SVG Visuals & Graphic Diagrams
│   ├── hero-banner.svg           # Animated Cyberpunk README Header
│   ├── architecture-diagram.svg  # High-Resolution System Architecture Schematic
│   └── features-grid.svg         # Feature Capabilities Visual Cards
├── backend/                      # Node.js + Express + Socket.io Server
│   ├── src/
│   │   ├── config/               # Database & Environment Configuration
│   │   ├── controllers/          # Auth, Projects, Tasks, Comments Controllers
│   │   ├── middleware/           # Auth JWT & RBAC Middleware
│   │   ├── routes/               # API Route Definitions
│   │   ├── scripts/              # Database Seed & Reset Management
│   │   ├── services/             # Socket.io Event Broadcaster
│   │   └── server.js             # Server Entry Point
│   └── tests/
│       └── api.test.js           # Automated Integration Test Suite
├── frontend/                     # React 18 + Vite + Tailwind Client
│   ├── src/
│   │   ├── components/           # Kanban Cards, Modals, Navbar, Board
│   │   ├── context/              # Auth & Theme Context Providers
│   │   ├── pages/                # Dashboard, Project Details, Auth Pages
│   │   └── services/             # API Axios Client & Socket Handler
├── HANDOVER.md                   # Enterprise Client Handover Package
├── TESTING.md                    # QA Checklist & Automated Testing Documentation
└── package.json                  # Root Workspace Orchestration Manifest
```

---

## 🔒 Enterprise Security & Deployment

### Production Build
To create an optimized production bundle of the client frontend:
```bash
npm run build
```

### Process Management with PM2
```bash
npm install -g pm2
cd backend
pm2 start src/server.js --name "taskflow-engine" --env production
```

### PostgreSQL Migration
To switch from embedded SQLite to PostgreSQL in production environments:
1. Update `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL=postgres://username:password@localhost:5432/taskflow_db
   ```
2. Restart backend engine. Schema detection & table initialization run automatically.

---

## 📄 License & Handover Documentation

- 📘 **Client Handover Manual**: Refer to [HANDOVER.md](HANDOVER.md) for enterprise deployment and system operations.
- 🧪 **Testing & QA Manual**: Refer to [TESTING.md](TESTING.md) for full API specs and manual QA verification.
- ⚖️ **License**: Open-source under the [MIT License](LICENSE).

<br/>

<div align="center">

Made with ❤️ by [**FarhanCodeSpace**](https://github.com/FarhanCodeSpace) with high-performance engineering for modern Agile teams.

</div>
