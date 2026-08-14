# Comprehensive Testing Manual & QA Framework - Taskflow

This document provides a thorough overview of the testing mechanism, automated integration test suite, manual QA checklist, and API validation procedures for **Taskflow Project Management Tool**.

---

## 1. Automated Testing Mechanism

Taskflow includes a lightweight, ultra-fast automated integration test suite built on Node.js's native test runner (`node:test`) and assertion library (`node:assert/strict`).

### Running Automated Tests

Run automated tests from the workspace root or backend directory:

```bash
# Root directory execution
npm test

# Direct backend directory execution
npm --prefix backend run test
```

### Automated Test Cases Included

The automated test suite (`backend/tests/api.test.js`) validates end-to-end functionality:

1. **Database Tables Initialization & Pristine State**:
   - Ensures zero leftover mock records exist on clean database startups.
2. **User Authentication System - Registration**:
   - Validates user insertion, duplicate email prevention, and JWT token generation.
3. **Password Hashing & Password Match Verification**:
   - Tests `bcryptjs` password hashing and verifies failure on invalid credentials.
4. **Project & Kanban Board Management**:
   - Tests project creation, key assignment, ownership mapping, and default list column generation (*Backlog*, *To Do*, *In Progress*, *In Review*, *Done*).
5. **Task Creation & Kanban Position Management**:
   - Tests rich task creation (story points, tags, subtasks), assignee mapping, and column movement/reordering.
6. **Real-Time Notification Workflow**:
   - Tests system notification generation and read status state updates.

### Automated Test Execution Results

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

---

## 2. Manual QA Test Plan Checklist

Use the following step-by-step checklist to perform manual user acceptance testing (UAT):

### A. Authentication & Onboarding
- [ ] Navigate to `/register` and create a new enterprise user.
- [ ] Verify automatic redirection to the empty project dashboard.
- [ ] Logout and navigate to `/login`.
- [ ] Attempt logging in with incorrect password (verify error message display).
- [ ] Login with correct credentials (verify successful JWT session restoration).

### B. Project Management
- [ ] Click **"+ New Project"** in the top navigation header.
- [ ] Enter Project Name (e.g. *Website Redesign*), Key (*RED*), and Description.
- [ ] Verify project creation and automatic navigation to the project detail view.
- [ ] Verify default 5 Kanban columns are rendered (*Backlog*, *To Do*, *In Progress*, *In Review*, *Done*).

### C. Kanban Task Board & Drag-and-Drop
- [ ] Click **"+ Add Task"** on the *To Do* column.
- [ ] Fill out Title, Description, Priority (*High*), Story Points (*3*), Tags, and Subtasks.
- [ ] Drag task card from *To Do* to *In Progress* column.
- [ ] Verify smooth animation and position persistence upon page refresh.
- [ ] Open Task Details modal by clicking card; add a comment and mark subtask complete.

### D. Multi-User Real-time Collaboration (WebSockets)
- [ ] Open application in two separate browser windows (or incognito).
- [ ] Log in as User A in Window 1 and User B in Window 2.
- [ ] Move a task in Window 1; observe instant real-time movement in Window 2 without refresh.
- [ ] Post a comment in Window 1; verify immediate notification badge update in Window 2.

---

## 3. API Endpoint Testing Reference (cURL / Postman)

### 1. Health Check
```bash
curl -X GET http://localhost:5000/api/health
```
*Expected Response:* `{"status":"ok","time":"2026-08-03T21:40:00.000Z"}`

### 2. User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"QA Lead","email":"qa@enterprise.com","password":"Password123!"}'
```

### 3. User Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"qa@enterprise.com","password":"Password123!"}'
```

### 4. Fetch Projects (Authenticated)
```bash
curl -X GET http://localhost:5000/api/projects \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

---

## 4. WebSocket Verification Procedure

To test Socket.io live synchronization manually using cURL or browser dev console:

```javascript
// Paste in Browser Console (with Socket.io client loaded):
const socket = io('http://localhost:5000');
socket.emit('join_project', 1);

socket.on('task_moved', (data) => {
  console.log('Real-time Task Movement Event Received:', data);
});
```
