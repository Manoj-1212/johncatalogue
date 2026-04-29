# JohnTailor Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies (2-3 minutes)

```bash
# Backend
cd server
npm install

# Frontend (from root directory)
cd ../client
npm install
```

### Step 2: Set Up Database

Ensure PostgreSQL is running, then:

```bash
# From server directory
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### Step 3: Start Both Servers

**Terminal 1 - Backend**:
```bash
cd server
npm run dev
```
✓ Server running on `http://localhost:4000`

**Terminal 2 - Frontend**:
```bash
cd client
npm run dev
```
✓ Frontend running on `http://localhost:5173`

### Step 4: Access the Application

- **Customer View**: `http://localhost:5173/`
- **Admin Panel**: `http://localhost:5173/admin`
- **Admin Credentials**: 
  - Username: `admin`
  - Password: `johntailor2024`

---

## 📋 What Works Out of the Box

✅ **Database**: PostgreSQL schema with collar, cuff, fabric, composite, and admin user models  
✅ **Backend API**: All CRUD endpoints for assets and composites  
✅ **Authentication**: JWT-based admin login  
✅ **Frontend**: Responsive React UI with Tailwind CSS styling  
✅ **File Upload**: Asset and composite image upload with multer  
✅ **State Management**: Zustand stores for configuration and admin auth  
✅ **API Integration**: Axios client with interceptors for JWT headers  

---

## 🎨 Next Steps

1. **Upload Sample Images**: Use the admin panel to upload collar, cuff, and fabric images
2. **Create Composite Mappings**: Map specific collar+cuff+fabric combinations to pre-rendered shirt images
3. **Customize Branding**: Edit colors and fonts in `tailwind.config.js` and globals CSS
4. **Deploy**: Build and deploy to your hosting platform

---

## 📝 File Overview

### Backend Files Created
- `server/src/index.ts` — Express server entry point
- `server/src/controllers/` — Auth, assets, and composites controllers
- `server/src/routes/` — API route definitions
- `server/src/middleware/` — JWT auth and file upload middleware
- `server/src/prisma/schema.prisma` — Database schema
- `server/src/prisma/seed.ts` — Database seeding script

### Frontend Files Created
- `client/src/App.tsx` — Main app with routing
- `client/src/pages/` — Catalogue, AdminLogin, AdminPortal pages
- `client/src/components/` — Layout, catalogue, and admin components
- `client/src/store/` — Zustand config and admin stores
- `client/src/hooks/` — useAssets and useComposite hooks
- `client/src/lib/api.ts` — Axios API client
- `client/src/styles/globals.css` — Design tokens and global styles

---

## ⚠️ Important

- Change the default admin password before deployment
- Update `JWT_SECRET` in production
- Configure PostgreSQL connection string in `.env`

For detailed documentation, see `README.md` and `JohnTailor_Copilot_Context.md`.
