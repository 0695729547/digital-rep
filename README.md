# 🎓 CoICT Digital Repository System

A modern, production-ready full-stack academic research repository built for CoICT (College of Information and Communication Technology), University of Dar es Salaam.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, React Router v6 |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Storage | Local uploads (Cloudinary optional) |
| Auth | JWT + bcryptjs |
| Charts | Recharts |
| File Upload | Multer + react-dropzone |

---

## 🎨 Design System

- **60% Primary** — Deep navy `#0f0f2d` (backgrounds)
- **30% Secondary** — `#16183a` (cards, panels)
- **10% Accent** — Hot pink `#e91e8c` (buttons, highlights)
- **Typography** — Syne (display) + DM Sans (body)

---

## 📁 Project Structure

```
coict-repository/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── documentController.js
│   │   ├── adminController.js
│   │   └── bookmarkController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Document.js
│   │   └── index.js          (Category, Bookmark, Analytics)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── documents.js
│   │   ├── admin.js
│   │   ├── categories.js
│   │   ├── bookmarks.js
│   │   ├── analytics.js
│   │   ├── users.js
│   │   └── notifications.js
│   ├── utils/
│   │   ├── db.js
│   │   └── seeder.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── NotificationDropdown.jsx
    │   │   │   └── Skeletons.jsx
    │   │   ├── documents/
    │   │   │   └── DocumentCard.jsx
    │   │   └── layout/
    │   │       ├── MainLayout.jsx
    │   │       └── Sidebar.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── SearchPage.jsx
    │   │   ├── DocumentDetailPage.jsx
    │   │   ├── UploadPage.jsx
    │   │   ├── BookmarksPage.jsx
    │   │   ├── MyUploadsPage.jsx
    │   │   ├── ProfilePage.jsx
    │   │   └── admin/
    │   │       ├── AdminDashboardPage.jsx
    │   │       ├── AdminDocumentsPage.jsx
    │   │       ├── AdminUsersPage.jsx
    │   │       └── AdminCategoriesPage.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Git

---

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd coict-repository
```

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
```

**Frontend:**
```bash
cd ../frontend
npm install
```

---

### 2. Configure Environment

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/coict_repository
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173

# Optional - Cloudinary (leave blank to use local storage)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

For **MongoDB Atlas**, replace MONGO_URI with:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/coict_repository
```

---

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 4 sample users (admin, lecturer, 2 students)
- 6 categories
- 8 approved research documents
- Sample bookmarks & analytics

---

### 4. Run the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App starts on http://localhost:5173
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@coict.ac.tz | password123 |
| **Lecturer** | lecturer@coict.ac.tz | password123 |
| **Student** | student@coict.ac.tz | password123 |

---

## 📋 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Private |
| PUT | `/api/auth/profile` | Private |
| PUT | `/api/auth/change-password` | Private |
| GET | `/api/auth/notifications` | Private |

### Documents
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/documents` | Public |
| POST | `/api/documents` | Private |
| GET | `/api/documents/:id` | Public |
| PUT | `/api/documents/:id` | Private |
| DELETE | `/api/documents/:id` | Private |
| POST | `/api/documents/:id/download` | Public |
| GET | `/api/documents/trending` | Public |
| GET | `/api/documents/recommendations` | Private |
| GET | `/api/documents/my-uploads` | Private |

### Admin
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/admin/stats` | Admin |
| GET | `/api/admin/documents/pending` | Admin |
| PUT | `/api/admin/documents/:id/approve` | Admin |
| PUT | `/api/admin/documents/:id/reject` | Admin |
| GET | `/api/admin/users` | Admin |
| PUT | `/api/admin/users/:id` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |

### Other
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/categories` | Public |
| POST | `/api/categories` | Admin |
| GET | `/api/bookmarks` | Private |
| POST | `/api/bookmarks/toggle` | Private |
| GET | `/api/analytics/trending-topics` | Public |

---

## ✨ Features

### Core
- [x] JWT authentication with role-based access control (Student / Lecturer / Admin)
- [x] PDF-only upload with drag & drop (Multer + Cloudinary optional)
- [x] Full-text search with MongoDB text indexes
- [x] Advanced filters (department, category, year, keyword, author)
- [x] Sorting by newest, most viewed, most downloaded
- [x] Pagination on all listing pages
- [x] Smart recommendations based on user view history + keywords
- [x] Trending documents & topics
- [x] Download tracking with analytics
- [x] Bookmark / favorites system
- [x] Duplicate title detection on upload
- [x] Document approval workflow (pending → approved / rejected)
- [x] In-app real-time notifications (polling every 30s)

### Admin Panel
- [x] Analytics dashboard with live charts (Line, Bar, Pie via Recharts)
- [x] 7-day activity trend chart
- [x] Documents by department visualization
- [x] Approve / reject submissions with reason
- [x] User management (activate/deactivate, change role, delete)
- [x] Category CRUD with custom icon & color picker

### UX
- [x] Responsive sidebar (desktop) + hamburger menu (mobile)
- [x] Loading skeletons on all data-fetching pages
- [x] Smooth transitions and hover effects
- [x] Toast notifications for all actions
- [x] Dark theme with 60-30-10 color system

---

## 🛡️ Security

- Passwords hashed with bcryptjs (12 salt rounds)
- JWT tokens with configurable expiry
- Rate limiting (200 req / 15 min per IP)
- Helmet.js for HTTP security headers
- Input validation with express-validator
- File type validation (PDF only, 50MB limit)
- Protected routes on both frontend and backend
- CORS configured for frontend origin only

---

## 🚀 Production Deployment

### Backend (e.g., Railway / Render)
1. Set all environment variables
2. Set `NODE_ENV=production`
3. Use MongoDB Atlas URI
4. Configure Cloudinary for file storage
5. `npm start`

### Frontend (e.g., Vercel / Netlify)
1. Set `VITE_API_URL=https://your-backend.com/api`
2. `npm run build`
3. Deploy `dist/` folder

---

## 📝 License

MIT — Built for CoICT, University of Dar es Salaam
