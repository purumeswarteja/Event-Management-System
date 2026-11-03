# EventHub – Event Moderation, Approval & Management System

EventHub is an end-to-end full-stack MERN (MongoDB, Express, React, Node.js) platform with event management, QR code ticketing, ticket scanning verification, organizer verification, fraud prevention, and admin moderation workflows.

---

## Key Features

- **User Authentication & Role Management:**
  - Secure JWT authentication with cookies/tokens.
  - User roles: Standard Users (organizers/participants) and Moderation Admins.
  - Active / Suspended account status enforcement.

- **Event Lifecycle & Moderation Workflow:**
  - Users create events with details, schedule, venue, capacity, and cover images.
  - Events start with approval status `pending`.
  - Authorized Admins can **Approve**, **Reject** (with reason), or **Request Changes** (with instructions).
  - Organizers receive real-time status updates and can edit & resubmit modified events.
  - Public exploration displays only admin-approved events.

- **Fraud Prevention & Event Reporting:**
  - Users can report suspicious or fraudulent events with specific categories and descriptions.
  - Prevention against duplicate report spam.
  - Admin report investigation panel to review claims, dismiss false flags, or resolve/delete violating events.

- **Organizer Verification:**
  - Verification badges for verified organizers (`isEmailVerified`, `isPhoneVerified`, `organizerVerificationStatus`).
  - Users can request verification directly from their profile dashboard.

- **Ticketing & Attendance:**
  - Instant ticket generation with encrypted QR codes.
  - Real-time QR scanner for event check-in and attendance tracking.
  - Export attendance reports as CSV.

---

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/          # Database and environment configurations
│   │   ├── controllers/     # Admin, Auth, Event, Registration, Report, User
│   │   ├── middleware/      # Authentication & Admin authorization middleware
│   │   ├── models/          # User, Event, Registration, Report schemas
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # Socket.io real-time notifications
│   │   ├── utils/           # QR generator, Email, Token helpers
│   │   ├── app.js           # Express app setup and middleware
│   │   ├── seed.js          # Database seeder (Admin, sample users, events)
│   │   └── server.js        # Server entry point
│   ├── uploads/             # Static file storage for event posters
│   └── package.json
│
├── Frontendd/
│   ├── src/
│   │   ├── components/      # Modals, Navbar, Hero, and UI components
│   │   ├── context/         # AuthContext and state providers
│   │   ├── pages/           # AdminDashboard, AdminLogin, Dashboard, Explore, Home, Auth
│   │   ├── App.jsx          # Router & Route Guards
│   │   └── main.jsx         # Entry point
│   └── package.json
│
└── package.json             # Root workspace runner
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```
Or manually:
```bash
cd backend && npm install
cd ../Frontendd && npm install
```

### 2. Configure Environment Variables
- Backend `.env`:
  ```env
  PORT=5000
  NODE_ENV=development
  MONGO_URI=mongodb://localhost:27017/eventhub
  JWT_SECRET=your_jwt_secret_key_here
  CLIENT_URL=http://localhost:5173
  ```
- Frontend `.env`:
  ```env
  VITE_API_BASE_URL=http://localhost:5000/api
  ```

### 3. Seed Database
```bash
npm run seed
```
This sets up sample users, events, and the default admin account:
- **Admin Email**: `admin@eventhub.com`
- **Admin Password**: `Admin@123`

### 4. Run the Application
In separate terminals or via root scripts:
```bash
# Start backend (Port 5000)
npm run dev:backend

# Start frontend (Port 5173)
npm run dev:frontend
```

---

## Default Access & Portals
- **Web App**: `http://localhost:5173/`
- **Admin Portal**: `http://localhost:5173/admin/login`
- **Backend API**: `http://localhost:5000/api`
