# CodeAlpha Tasks — Software Engineering Portfolio Repository

![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-v4.21-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-v18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![WebRTC](https://img.shields.io/badge/WebRTC-RealTime-333333?style=for-the-badge&logo=webrtc&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)

Welcome to the central repository for the **CodeAlpha Full-Stack Engineering Internship Projects**. This repository houses three full-stack web applications demonstrating mastery in RESTful APIs, real-time WebSockets & WebRTC peer-to-peer communication, database modeling, authentication systems, and modern interactive UI/UX design.

---

## 📋 Table of Contents

- [🚀 Included Projects](#-included-projects)
  - [1. Nexora — Social Media Platform](#1-nexora--social-media-platform)
  - [2. Nexus — Real-Time Communication Platform](#2-nexus--real-time-communication-platform)
  - [3. Taskflow — Project Management & Kanban Suite](#3-taskflow--project-management--kanban-suite)
- [📁 Repository Structure](#-repository-structure)
- [🛠️ Global Prerequisites & Setup](#️-global-prerequisites--setup)
- [💻 Getting Started](#-getting-started)
- [🔐 Security & Environment Variables](#-security--environment-variables)
- [📜 License](#-license)
- [👤 Author & Acknowledgments](#-author--acknowledgments)

---

## 🚀 Included Projects

---

### 1. Nexora — Social Media Platform
> **Directory**: `CodeAlpha_Nexora - Social Media Platform`

A full-stack social networking application built with **Express.js** and **SQLite**, designed to deliver real-time social interaction with lightweight performance.

#### Key Features
- **User Authentication**: Secure Registration & Login utilizing `bcryptjs` password hashing and `JWT` token authorization.
- **Dynamic Activity Feed**: Real-time post feed sorted by creation timestamp.
- **Rich Post Creation & Media Uploads**: Create posts with text and image attachments powered by `multer`.
- **Social Engagement**: Interactive post liking, comment threads, and dynamic engagement counts.
- **User Profiles & Search**: Comprehensive user profiles displaying user-specific posts and search filters.
- **Security & Rate Limiting**: Protected routes with middleware verification and rate limiting.

#### Tech Stack
- **Backend**: Node.js, Express.js, JWT, BcryptJS, Multer
- **Database**: SQLite3
- **Frontend**: Vanilla JavaScript (ES6+), HTML5, Custom CSS3 Design System

---

### 2. Nexus — Real-Time Communication Platform
> **Directory**: `CodeAlpha_Nexus - Real-Time Communication App`

A real-time peer-to-peer video conferencing and collaborative workspace app built with **WebRTC**, **Socket.io**, and modern **React / Next.js**.

#### Key Features
- **HD Video & Audio Calls**: Peer-to-peer low-latency WebRTC media streams.
- **Screen Sharing**: One-click screen and application window sharing.
- **Live Text Chat**: Real-time room chat with instant messaging via WebSockets.
- **Room Code System**: Secure instant room creation and joinable room links.
- **Bandwidth Adaptation**: Dynamic media stream adjustment for network stability.
- **Modern Dark Interface**: Glassmorphism design system built for focused video meetings.

#### Tech Stack
- **Frontend & App Framework**: Next.js, React, Tailwind CSS
- **Real-Time Engine**: WebRTC, Socket.io-client
- **Backend Signaling**: Node.js, Express, Socket.io
- **Monorepo Manager**: `pnpm` workspaces

---

### 3. Taskflow — Project Management & Kanban Suite
> **Directory**: `CodeAlpha_Taskflow - Project Management Tool`

An intuitive, enterprise-grade project management application designed to organize workflows through interactive Kanban boards.

#### Key Features
- **Interactive Kanban Boards**: Drag-and-drop task management across dynamic workflow columns (To Do, In Progress, In Review, Done).
- **Task Detailed Modals**: Priority levels (Low, Medium, High, Urgent), due dates, tags, assignees, and descriptions.
- **Custom Columns**: Create, edit, reorder, and delete board columns seamlessly.
- **Filter & Search**: Real-time filtering by task title, priority, or assigned member.
- **Activity Logs**: Track task movement history and project updates.

#### Tech Stack
- **Backend**: Express.js, SQLite (Prisma ORM)
- **Frontend**: Responsive Single-Page Application (SPA) with Vanilla JS / Modular UI
- **Tooling**: Node.js, Nodemon

---

## 📁 Repository Structure

```
codealpha_tasks/
├── CodeAlpha_Nexora - Social Media Platform/
│   ├── src/
│   │   ├── controllers/      # API Controllers
│   │   ├── db/               # SQLite Connection & Schemas
│   │   ├── middleware/       # Auth & Rate Limiting Middleware
│   │   └── routes/           # Express Endpoint Routes
│   ├── public/               # Static Frontend Assets
│   ├── uploads/              # Uploaded Media Storage
│   ├── server.js             # Entry Point Server
│   └── package.json
│
├── CodeAlpha_Nexus - Real-Time Communication App/
│   ├── apps/
│   │   ├── web/              # React / Next.js Frontend Application
│   │   └── server/           # Socket.io Signaling Server
│   ├── packages/             # Shared Monorepo Utilities & Types
│   ├── docker-compose.yml    # Container Deployment Config
│   ├── pnpm-workspace.yaml
│   └── package.json
│
├── CodeAlpha_Taskflow - Project Management Tool/
│   ├── backend/              # Node.js Express REST API & Database
│   ├── frontend/             # Single Page Kanban UI
│   ├── HANDOVER.md           # Maintenance & Architecture Guide
│   ├── TESTING.md            # Test Suite Documentation
│   └── package.json
│
├── .gitignore                # Root Git Ignore Configuration
├── LICENSE                   # MIT License
└── README.md                 # Master Portfolio Readme
```

---

## 🛠️ Global Prerequisites & Setup

Ensure you have the following installed on your machine:
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher (or **pnpm** `v8.0.0+` for Nexus)
- **Git**: installed locally

---

## 💻 Getting Started

### 1️⃣ Running Nexora (Social Media Platform)
```bash
# Navigate to Nexora directory
cd "CodeAlpha_Nexora - Social Media Platform"

# Install dependencies
npm install

# Seed sample database (optional)
npm run seed

# Start development server
npm run dev
# App will run at: http://localhost:5000
```

### 2️⃣ Running Nexus (Real-Time Communication App)
```bash
# Navigate to Nexus directory
cd "CodeAlpha_Nexus - Real-Time Communication App"

# Install monorepo dependencies with pnpm
pnpm install

# Copy environment template
cp .env.example .env

# Run parallel development server
pnpm dev
# Web app runs at: http://localhost:3000
# Socket server runs at: http://localhost:4000
```

### 3️⃣ Running Taskflow (Project Management Tool)
```bash
# Navigate to Taskflow directory
cd "CodeAlpha_Taskflow - Project Management Tool"

# Install all workspace dependencies
npm run install:all

# Seed database
npm run db:seed

# Start backend & frontend
npm run dev
# Access Taskflow UI at: http://localhost:3000
```

---

## 🔐 Security & Environment Variables

- Each project contains a `.env.example` template.
- Copy `.env.example` to `.env` inside each project root and configure your secret keys (JWT secret, DB connections, port configurations).
- **Never commit `.env` files** containing sensitive production credentials to GitHub. (This repository includes a pre-configured root `.gitignore`).

---

## 📜 License

This repository is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 👤 Author & Acknowledgments

Developed as part of the **CodeAlpha Full Stack Development Internship Program**.

- **Author**: Muhammad Farhan (CodeAlpha Intern)
- **GitHub**: [github.com](https://github.com/)

---

*⭐ If you find these projects helpful or inspirational, feel free to star this repository!*
