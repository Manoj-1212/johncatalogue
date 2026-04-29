# JohnTailor Configurator — Build & Setup Guide

## Overview

JohnTailor is a premium bespoke tailoring configurator application built with:
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + PostgreSQL + Prisma
- **Image Compositing**: Sharp
- **State Management**: Zustand + React Query

The application lets customers visually configure custom shirts by selecting collar, cuff, and fabric options. An admin portal manages all assets and composite mappings.

---

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 12+ (for database)
- Git

---

## Setup Instructions

### 1. Install Dependencies

#### Backend Setup

```bash
cd server
npm install
```

#### Frontend Setup

```bash
cd ../client
npm install
cd ..
```

### 2. Configure Environment Variables

#### Backend (.env)

```bash
# server/.env
DATABASE_URL=postgresql://postgres:password@localhost:5432/johntailor
JWT_SECRET=johntailor-dev-secret-key-2024
CLIENT_URL=http://localhost:5173
PORT=4000
NODE_ENV=development
```

Update `DATABASE_URL` with your PostgreSQL credentials.

#### Frontend (.env)

```bash
# client/.env
VITE_API_URL=http://localhost:4000
```

### 3. Set Up Database

```bash
# From server directory
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

This will:
- Generate Prisma client
- Run migrations
- Seed the database with sample collar styles, cuff styles, fabrics, and admin user

**Default Admin Credentials**:
- Username: `admin`
- Password: `johntailor2024`

⚠️ **Change these credentials in production!**

---

## Running the Application

### Start Backend Server

```bash
cd server
npm run dev
```

Server will run on `http://localhost:4000`

### Start Frontend Dev Server

```bash
cd client
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## Access Points

- **Customer Configurator**: `http://localhost:5173/`
- **Admin Portal**: `http://localhost:5173/admin`
- **Admin Login**: `http://localhost:5173/admin/login`
- **API Health Check**: `http://localhost:4000/api/health`

---

## API Endpoints

### Authentication
- `POST /api/auth/login` — Login with credentials, returns JWT token

### Assets (Public GET, Admin POST/DELETE)
- `GET /api/collars` — List all collar styles
- `POST /api/collars` — Create collar (multipart form)
- `DELETE /api/collars/:id` — Delete collar

- `GET /api/cuffs` — List all cuff styles
- `POST /api/cuffs` — Create cuff
- `DELETE /api/cuffs/:id` — Delete cuff

- `GET /api/fabrics` — List all fabrics
- `POST /api/fabrics` — Create fabric
- `DELETE /api/fabrics/:id` — Delete fabric

### Composite Images
- `GET /api/composites?collarId=X&cuffId=Y&fabricId=Z` — Get composite for combination
- `GET /api/composites` — List all composites (admin only)
- `POST /api/composites` — Create/update composite (admin only)
- `DELETE /api/composites/:id` — Delete composite (admin only)

### Static Files
- `GET /uploads/:folder/:filename` — Serve uploaded images

---

## Project Structure

```
johncatalogue/
├── server/                           # Express backend
│   ├── src/
│   │   ├── index.ts                  # Entry point
│   │   ├── controllers/              # Request handlers
│   │   ├── routes/                   # API routes
│   │   ├── middleware/               # Auth, upload utilities
│   │   ├── lib/                      # Composite engine
│   │   └── prisma/                   # Database schema & seeds
│   ├── uploads/                      # Stored images
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
├── client/                           # React frontend
│   ├── src/
│   │   ├── main.tsx                  # Entry point
│   │   ├── App.tsx                   # Router setup
│   │   ├── components/               # React components
│   │   ├── pages/                    # Top-level pages
│   │   ├── store/                    # Zustand stores
│   │   ├── hooks/                    # Custom hooks
│   │   ├── lib/                      # API client
│   │   └── styles/                   # Global CSS
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── .env
│
├── .gitignore
└── README.md
```

---

## Key Features

### Customer Side
- **Shirt Preview**: Real-time composite image preview of selected collar, cuff, and fabric
- **Interactive Selection**: Scroll through options with immediate visual feedback
- **Configuration Summary**: Shows selected combination
- **Email Enquiry**: "Request This Shirt" button opens pre-filled email template

### Admin Side
- **Asset Management**: Upload collar styles, cuff styles, and fabrics
- **Composite Mapping**: Link specific collar+cuff+fabric combinations to pre-rendered shirt images
- **CRUD Operations**: Create, read, and delete assets
- **JWT Authentication**: Secure admin access

---

## Image Requirements

### Asset Images (Collars, Cuffs, Fabrics)
- Format: PNG, JPEG, or WebP
- Recommended size: Collars/Cuffs 400×400px, Fabrics 300×300px
- Max file size: 10MB

### Composite Images
- Format: PNG, JPEG, or WebP
- Canvas size: 1200×1600px (portrait orientation)
- Should feature the complete shirt appearance

---

## Database Schema

### Models
- `CollarStyle` — Collar design with image and metadata
- `CuffStyle` — Cuff design with image and metadata
- `Fabric` — Fabric option with color swatch
- `CompositeImage` — Pre-rendered shirt image for specific collar+cuff+fabric combination
- `AdminUser` — Admin credentials with bcrypt-hashed password

**Unique Constraint**: CompositeImage enforces one mapping per (collarId, cuffId, fabricId) combination.

---

## Building for Production

### Backend
```bash
cd server
npm run build
npm start
```

### Frontend
```bash
cd client
npm run build
```

Output will be in `client/dist/`. Deploy using your hosting service (Vercel, Netlify, AWS, etc.).

---

## Troubleshooting

### CORS Errors
Ensure `CLIENT_URL` in `server/.env` matches your frontend URL.

### Database Connection Issues
Check PostgreSQL is running and connection string is correct.

### Image Upload Fails
- Verify file size < 10MB
- Check `server/uploads/` has write permissions
- Ensure mime type is PNG, JPEG, or WebP

### Admin Login Not Working
- Confirm database was seeded: `npm run prisma:seed`
- Check JWT_SECRET is set in `.env`

---

## Support

For questions or issues, refer to the JohnTailor_Copilot_Context.md for detailed documentation.

---

**Version**: 1.0.0  
**Last Updated**: April 2026
