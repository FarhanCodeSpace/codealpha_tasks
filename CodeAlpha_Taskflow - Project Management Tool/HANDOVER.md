# Enterprise Client Handover Package - Taskflow Project Management Tool

Welcome to **Taskflow**, a high-performance, real-time enterprise collaborative project management platform built with React, Node.js, Express, SQLite/PostgreSQL, and WebSockets.

This document serves as the official **Client Handover Manual**, providing complete documentation for operating, deploying, maintaining, and scaling the system in production.

---

## 1. System Architecture & Tech Stack

### Architecture Overview
Taskflow follows a decoupled client-server architecture designed for high scalability, real-time multi-user synchronization, and instant responsiveness.

```
                  ┌────────────────────────────────────────┐
                  │          React + Vite + Tailwind       │
                  │              Frontend (SPA)            │
                  └──────────────────┬─────────────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     │ REST API & Socket.io (WS)     │
                     └───────────────┬───────────────┘
                                     │
                  ┌──────────────────▼─────────────────────┐
                  │       Node.js / Express Backend        │
                  │   - JWT Auth & RBAC Security           │
                  │   - Real-Time WebSocket Broadcaster    │
                  │   - Unified DB Abstraction Layer       │
                  └──────────────────┬─────────────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     ▼                               ▼
            SQLite (Embedded Default)      PostgreSQL (Production Option)
```

### Technology Matrix
- **Frontend Stack**: React 18, Vite 5, TailwindCSS 3, Lucide React icons, `@dnd-kit` (drag & drop engine), HTML5 Canvas & SVG.
- **Backend Stack**: Node.js (ES Modules), Express.js, Socket.io, `bcryptjs` (password hashing), `jsonwebtoken` (JWT auth).
- **Database Layer**: Dual-mode engine supporting embedded **SQLite 3** out-of-the-box (zero configuration needed) and seamlessly upgradable to **PostgreSQL** via `DATABASE_URL`.

---

## 2. Prerequisites & Environment Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Environment Configuration
Copy the provided `.env.example` templates to create your environment configuration files:

1. **Root Workspace / Backend Configuration** (`backend/.env`):
```env
PORT=5000
NODE_ENV=production
JWT_SECRET=your_super_secret_production_key_change_in_prod
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=
SEED_DEMO_DATA=false
ALLOW_DEMO_LOGIN=false
```

2. **Frontend Environment Configuration** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 3. Installation & Getting Started

### 1-Step Dependency Installation
Run the following command from the project root directory:
```bash
npm run install:all
```
This installs dependencies across the root, backend, and frontend packages.

### Database Initialization
The database schema initializes automatically on backend startup. To start with a clean production state or perform operations:

- **Reset Database (Clean 0-record state)**:
  ```bash
  npm run db:reset
  ```

- **Seed Optional Sample Data (For evaluation/testing)**:
  ```bash
  npm run db:seed
  ```

---

## 4. First-Time Admin Account Setup

Since all demo data has been cleaned, perform the following steps to initialize your primary SuperAdmin / Owner account:

1. Launch the application (`npm run dev` or production build).
2. Open `http://localhost:5173/register` (or your domain).
3. Create your official administrator user account (e.g., `admin@yourcompany.com`).
4. Once registered, click **"+ New Project"** in the top navigation bar to create your organization's first workspace project.
5. Create Kanban lists (or use default automatically initialized columns: *Backlog*, *To Do*, *In Progress*, *In Review*, *Done*).
6. Invite team members via email to join your workspace projects.

---

## 5. Production Deployment Guide

### Option A: Node.js Process Manager (PM2)
1. Build frontend static assets:
   ```bash
   npm run build
   ```
2. Install PM2 globally:
   ```bash
   npm install -g pm2
   ```
3. Start backend application with PM2:
   ```bash
   cd backend
   pm2 start src/server.js --name "taskflow-backend" --env production
   ```
4. Serve static frontend assets using Nginx or Caddy pointing to `frontend/dist`.

### Option B: Docker Containerization
A standard `Dockerfile` can be created for container deployment:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/
RUN npm run install:all
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

---

## 6. Maintenance & Backup Guidelines

### Database Backup (SQLite)
If operating in default SQLite mode, perform periodic backups of the SQLite database file:
```bash
# Backup command
cp backend/data/database.sqlite backend/data/backups/database-$(date +%Y%m%d).sqlite
```

### PostgreSQL Migration
To migrate from SQLite to PostgreSQL in enterprise production environments:
1. Provision a PostgreSQL database instance.
2. Update `backend/.env` with your PostgreSQL connection string:
   ```env
   DATABASE_URL=postgres://user:password@hostname:5432/taskflow_db
   ```
3. Restart the backend server. The database layer will detect PostgreSQL, verify table schema, and connect seamlessly.

---

## 7. Handover Checklist & Sign-Off

| Component | Status | Verification Method |
| :--- | :---: | :--- |
| **Dummy Account Removal** | ✅ Cleared | SQLite database reset to 0 demo records |
| **Production Login UI** | ✅ Verified | Clean login card without demo login buttons |
| **Database Schema** | ✅ Initialized | Tables for users, projects, tasks, lists, comments, notifications |
| **Real-time Sync** | ✅ Operational | Socket.io event emission verified |
| **Automated Test Suite** | ✅ Passed | 6/6 API integration test cases passing (695ms) |
| **Production Build** | ✅ Succeeded | Vite bundle compiled with zero errors |
