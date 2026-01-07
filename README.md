# 📚 Library Management System

A full-stack web application for Indian libraries to manage books, seat reservations, and student admissions.

## Features

### Admin Features
- 👥 **Student Management** - Add students (credentials sent via email)
- 📖 **Book Management** - Add, edit, delete books with categories
- 📋 **Borrow Requests** - Approve/reject book requests, track overdue books
- 💺 **Seat Management** - Create seats (single or bulk)
- ⏰ **Shift Management** - 4-hour study shifts
- 📊 **Seat Allocation** - Assign seats to students by shift
- 💰 **Payment Tracking** - View all payments
- ⚙️ **Settings** - Configure borrow rules and fines

### Student Features
- 📚 **Browse Books** - Search and filter book catalog
- 📖 **Borrow Books** - Request and renew books
- 💺 **View Seat** - See allocated seat and shift details
- 📊 **Dashboard** - Overview of borrows and allocations

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Auth | JWT |
| Payments | Razorpay |
| Email | Nodemailer |

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- SMTP credentials (for email)

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd lms
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d

# Razorpay
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Email SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=Library <your_email@gmail.com>
```

Start backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Usage

1. Open `http://localhost:5173` in browser
2. Login with admin credentials:
   - **Email:** admin@library.com
   - **Password:** admin123

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user |

### Students (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List all students |
| POST | `/api/students` | Add student (sends email) |
| GET | `/api/students/:id` | Get student details |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | List books (with search) |
| POST | `/api/books` | Add book (Admin) |
| PUT | `/api/books/:id` | Update book (Admin) |
| DELETE | `/api/books/:id` | Delete book (Admin) |

### Borrow
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/borrow/request/:bookId` | Request borrow |
| GET | `/api/borrow/my-books` | My borrowed books |
| PUT | `/api/borrow/approve/:id` | Approve request (Admin) |
| PUT | `/api/borrow/return/:id` | Return book (Admin) |

### Seats & Shifts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/seats` | List/Create seats |
| POST | `/api/seats/bulk` | Bulk create seats |
| GET/POST | `/api/shifts` | List/Create shifts |
| GET/POST | `/api/allocations` | Manage allocations |

## Project Structure

```
lms/
├── backend/
│   ├── config/          # DB connection & seeder
│   ├── middleware/      # Auth middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # Email utility
│   ├── server.js        # Entry point
│   └── .env             # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/  # Reusable UI components
    │   ├── context/     # Auth context
    │   ├── pages/       # Page components
    │   ├── services/    # API client
    │   └── App.jsx      # Routes
    └── index.html
```

## Default Settings

| Setting | Default Value |
|---------|---------------|
| Max books per student | 2 |
| Borrow duration | 14 days |
| Fine per day | ₹5 |
| Renewal allowed | Yes (1 time) |

## License

MIT
