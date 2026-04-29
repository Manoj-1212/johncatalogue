# JohnTailor — Full Application Build Context for GitHub Copilot

---

## 1. PROJECT OVERVIEW

**Brand**: JohnTailor — A premium bespoke tailoring house.  
**Application Name**: JohnTailor Configurator  
**Purpose**: A deterministic image compositing system that lets customers visually configure a custom shirt by selecting a collar style, cuff style, and fabric. The final shirt image is rendered by compositing pre-uploaded PNG layers. An admin portal manages all assets and composite mappings.

**Tech Stack**:
- **Frontend**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS (with custom theme tokens)
- **State Management**: Zustand
- **Routing**: React Router v6
- **Backend**: Node.js + Express (REST API)
- **Database**: PostgreSQL (via Prisma ORM)
- **File Storage**: Local `/uploads` folder (swap for S3 in production)
- **Image Compositing**: Sharp (Node.js) — deterministic layer merging
- **Auth (Admin)**: JWT-based, simple username/password

---

## 2. BRAND & DESIGN SYSTEM

### 2.1 Brand Identity
- **Brand name**: JohnTailor
- **Tagline**: *"Crafted to your measure."*
- **Voice**: Refined, authoritative, understated luxury — like a Bond Street tailor
- **Aesthetic direction**: Editorial luxury catalogue. Think GQ meets Savile Row. Dark rich backgrounds, cream/ivory text, gold accents, serif headlines, generous whitespace.

### 2.2 Color Palette (CSS Variables)

```css
:root {
  --color-background:     #0E0D0B;   /* near-black warm */
  --color-surface:        #1A1915;   /* card surfaces */
  --color-surface-raised: #242218;   /* elevated panels */
  --color-border:         #2E2C26;   /* subtle borders */
  --color-gold:           #C9A84C;   /* primary accent — gold */
  --color-gold-light:     #E2C97E;   /* hover gold */
  --color-cream:          #F5F0E8;   /* primary text */
  --color-muted:          #8A8070;   /* secondary text */
  --color-danger:         #C0392B;
  --color-success:        #27AE60;
}
```

### 2.3 Typography

```css
/* Import in index.html */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Cormorant+Garamond:wght@300;400;500&family=Jost:wght@300;400;500&display=swap');

--font-display:  'Playfair Display', Georgia, serif;     /* H1, H2, brand name */
--font-body:     'Cormorant Garamond', Georgia, serif;   /* long-form, labels */
--font-ui:       'Jost', sans-serif;                     /* buttons, badges, nav */
```

### 2.4 Spacing & Radius

```css
--radius-sm:  4px;
--radius-md:  8px;
--radius-lg:  16px;
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 32px;
--spacing-xl: 64px;
```

### 2.5 Shadows & Textures
- Cards use `box-shadow: 0 4px 32px rgba(0,0,0,0.5)` 
- Gold accent elements use `text-shadow: 0 0 20px rgba(201,168,76,0.3)`
- Subtle grain texture overlay on body via CSS `::before` pseudo-element using SVG noise filter

---

## 3. APPLICATION ARCHITECTURE

```
johntailor/
├── client/                          # React frontend (Vite)
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx                  # Router setup
│   │   ├── styles/
│   │   │   └── globals.css          # CSS variables, resets
│   │   ├── store/
│   │   │   ├── configStore.ts       # Zustand: customer shirt config
│   │   │   └── adminStore.ts        # Zustand: admin asset lists
│   │   ├── pages/
│   │   │   ├── Catalogue.tsx        # Customer configurator (main)
│   │   │   ├── AdminLogin.tsx       # Admin login page
│   │   │   └── AdminPortal.tsx      # Admin dashboard (tabs)
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   └── Footer.tsx
│   │   │   ├── catalogue/
│   │   │   │   ├── ShirtCanvas.tsx  # Composited shirt preview
│   │   │   │   ├── OptionSelector.tsx # Collar/Cuff/Fabric picker
│   │   │   │   └── OptionCard.tsx   # Individual choice card
│   │   │   └── admin/
│   │   │       ├── AssetManager.tsx # Upload/delete collar,cuff,fabric
│   │   │       ├── CompositeMapper.tsx # Map combination → image
│   │   │       └── AssetTable.tsx   # Table listing assets
│   │   ├── hooks/
│   │   │   ├── useAssets.ts         # Fetch collar/cuff/fabric lists
│   │   │   └── useComposite.ts      # Resolve composite image URL
│   │   └── lib/
│   │       ├── api.ts               # Axios client, base URL
│   │       └── auth.ts              # JWT helpers
│
├── server/                          # Node + Express backend
│   ├── src/
│   │   ├── index.ts                 # Express entry point
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── routes/
│   │   │   ├── assets.ts            # CRUD for collar, cuff, fabric
│   │   │   ├── composites.ts        # CRUD for composite mappings
│   │   │   └── auth.ts              # Admin login/JWT
│   │   ├── controllers/
│   │   │   ├── assetsController.ts
│   │   │   └── compositesController.ts
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts    # JWT verification
│   │   │   └── upload.ts            # Multer config
│   │   └── lib/
│   │       └── compositeEngine.ts  # Sharp image compositing logic
│   └── uploads/                    # Stored images (gitignored)
│
├── package.json                     # Monorepo root (optional)
└── README.md
```

---

## 4. DATABASE SCHEMA (Prisma)

```prisma
// server/src/prisma/schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model CollarStyle {
  id          String   @id @default(cuid())
  name        String   @unique           // e.g. "Classic Spread"
  description String?
  imageUrl    String                     // stored filename, served at /uploads/collars/<file>
  createdAt   DateTime @default(now())
  composites  CompositeImage[]
}

model CuffStyle {
  id          String   @id @default(cuid())
  name        String   @unique           // e.g. "French Cuff"
  description String?
  imageUrl    String
  createdAt   DateTime @default(now())
  composites  CompositeImage[]
}

model Fabric {
  id          String   @id @default(cuid())
  name        String   @unique           // e.g. "Egyptian Cotton — White Herringbone"
  description String?
  color       String?                    // hex, for swatch fallback
  imageUrl    String                     // fabric texture thumbnail
  createdAt   DateTime @default(now())
  composites  CompositeImage[]
}

model CompositeImage {
  id            String   @id @default(cuid())
  collarId      String
  cuffId        String
  fabricId      String
  imageUrl      String                   // the pre-composited result image
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  collar        CollarStyle @relation(fields: [collarId], references: [id])
  cuff          CuffStyle   @relation(fields: [cuffId],   references: [id])
  fabric        Fabric      @relation(fields: [fabricId], references: [id])

  @@unique([collarId, cuffId, fabricId])  // one image per combination
}

model AdminUser {
  id           String   @id @default(cuid())
  username     String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
}
```

---

## 5. BACKEND API SPECIFICATION

### 5.1 Auth

| Method | Endpoint         | Auth | Description              |
|--------|-----------------|------|--------------------------|
| POST   | `/api/auth/login` | —    | Returns JWT token        |

**POST /api/auth/login** body: `{ username, password }` → `{ token }`

---

### 5.2 Assets API (Protected — Bearer JWT required for write operations)

#### Collar Styles
| Method | Endpoint                   | Auth   | Description          |
|--------|---------------------------|--------|----------------------|
| GET    | `/api/collars`             | Public | List all collars     |
| POST   | `/api/collars`             | Admin  | Upload new collar (multipart: `name`, `description`, `image`) |
| DELETE | `/api/collars/:id`         | Admin  | Delete collar        |

#### Cuff Styles
| Method | Endpoint                   | Auth   | Description          |
|--------|---------------------------|--------|----------------------|
| GET    | `/api/cuffs`               | Public | List all cuffs       |
| POST   | `/api/cuffs`               | Admin  | Upload new cuff      |
| DELETE | `/api/cuffs/:id`           | Admin  | Delete cuff          |

#### Fabrics
| Method | Endpoint                   | Auth   | Description          |
|--------|---------------------------|--------|----------------------|
| GET    | `/api/fabrics`             | Public | List all fabrics     |
| POST   | `/api/fabrics`             | Admin  | Upload new fabric    |
| DELETE | `/api/fabrics/:id`         | Admin  | Delete fabric        |

---

### 5.3 Composite Images API

| Method | Endpoint                                                      | Auth   | Description |
|--------|--------------------------------------------------------------|--------|-------------|
| GET    | `/api/composites?collarId=X&cuffId=Y&fabricId=Z`             | Public | Resolve composite for a combination. Returns `{ imageUrl }` or 404 |
| GET    | `/api/composites`                                             | Admin  | List all composites |
| POST   | `/api/composites`                                             | Admin  | Upload composite image for a combination (multipart: `collarId`, `cuffId`, `fabricId`, `image`) |
| DELETE | `/api/composites/:id`                                         | Admin  | Delete a composite mapping |

---

### 5.4 Static Files
```
GET /uploads/:folder/:filename
```
Express serves the `uploads/` directory statically. Sub-folders: `collars/`, `cuffs/`, `fabrics/`, `composites/`.

---

## 6. COMPOSITE ENGINE (Sharp — server/src/lib/compositeEngine.ts)

> **Note**: The primary display mode is "pre-mapped composites" — admin uploads the exact shirt image for each collar+cuff+fabric combination. The Sharp engine is a **fallback** for when a composite hasn't been manually uploaded yet.

```typescript
// compositeEngine.ts
import sharp from 'sharp';
import path from 'path';

interface CompositeOptions {
  baseImagePath: string;    // fabric/shirt base
  collarImagePath: string;  // collar layer PNG (with transparency)
  cuffImagePath: string;    // cuff layer PNG (with transparency)
  outputPath: string;
}

export async function buildComposite(opts: CompositeOptions): Promise<void> {
  await sharp(opts.baseImagePath)
    .composite([
      { input: opts.collarImagePath, blend: 'over' },
      { input: opts.cuffImagePath,   blend: 'over' },
    ])
    .png()
    .toFile(opts.outputPath);
}
```

**Compositing Rules**:
1. All layer images must be **PNG with transparency** (collar/cuff layers have transparent backgrounds)
2. All images composited at the same canvas size — recommend **1200×1600px** (portrait shirt)
3. Collar layer sits at the **top-center** of the canvas
4. Cuff layers sit at **bottom-left and bottom-right** (or a combined cuff strip image)
5. Fabric fills the shirt body as the **base layer**
6. The engine generates a deterministic cache key: `${collarId}_${cuffId}_${fabricId}.png`

---

## 7. FRONTEND — PAGE & COMPONENT SPECS

### 7.1 Page: Catalogue (Customer Configurator)

**Route**: `/`

**Layout**: Two-column on desktop (left: shirt preview, right: option selectors). Single column on mobile (preview top, options below).

**Left Panel — Shirt Preview (`ShirtCanvas.tsx`)**:
- Displays the resolved composite image for the current `{ collarId, cuffId, fabricId }` selection
- While loading: animated shimmer placeholder in the shape of a shirt silhouette
- If no composite found: shows a styled "No preview available for this combination" message with a dress shirt silhouette SVG icon
- Image crossfade transition (CSS opacity 0→1, 300ms) when the image source changes
- Below the image: a gold "Request This Shirt" CTA button (non-functional, leads to an enquiry email link)

**Right Panel — Option Selectors**:

Three sections, each with:
- Section label in `--font-ui`, uppercase, letter-spaced: **"COLLAR STYLE"**, **"CUFF STYLE"**, **"FABRIC"**
- A horizontal scrollable row of `OptionCard` components
- Selected card highlighted with gold border + subtle gold glow

**`OptionCard.tsx`** props: `{ id, name, imageUrl, selected, onSelect }`
- Fixed size: 120px × 150px
- Image fills top 100px (object-fit: cover)
- Name in `--font-body` at 13px at the bottom
- Gold border `2px solid var(--color-gold)` when selected
- Hover: subtle scale(1.03) transform

**Bottom of page**: Selected configuration summary bar
- Shows: `Collar: [name]  ·  Cuff: [name]  ·  Fabric: [name]`
- Styled like a luxury price tag in muted gold

---

### 7.2 Page: Admin Login (`AdminLogin.tsx`)

**Route**: `/admin/login`

- Centered card on dark background
- JohnTailor logo at top
- Username + Password fields (Jost font, dark input styling)
- "Enter" button in gold
- On success: stores JWT in `localStorage`, redirects to `/admin`
- On failure: shows inline error "Invalid credentials"

---

### 7.3 Page: Admin Portal (`AdminPortal.tsx`)

**Route**: `/admin` (protected — redirect to `/admin/login` if no JWT)

**Layout**: Full-width with a left sidebar navigation

**Sidebar links**:
- Collar Styles
- Cuff Styles
- Fabrics
- Composite Mappings
- (Logout button at bottom)

**Each asset management tab (`AssetManager.tsx`)** has:

1. **Upload Form** (top card):
   - `Name` text input
   - `Description` text input (optional)
   - For fabric only: `Color (hex)` input
   - `Image` file picker (accepts PNG, JPG, WebP)
   - "Upload" button → POST multipart to the relevant endpoint
   - Shows success/error toast notification

2. **Asset Table (`AssetTable.tsx`)** (below the form):
   - Columns: Thumbnail (48×48px), Name, Description, Actions
   - Actions: Delete button with confirmation dialog
   - Sorted by newest first

**Composite Mappings tab (`CompositeMapper.tsx`)**:

1. **Mapping Form**:
   - Dropdown: Select Collar Style (options loaded from GET /api/collars)
   - Dropdown: Select Cuff Style
   - Dropdown: Select Fabric
   - Image file picker: Upload the composite shirt image for this combination
   - "Save Mapping" button → POST multipart to /api/composites
   - If a mapping for this combination already exists, it updates (upsert)

2. **Mappings Table**:
   - Columns: Thumbnail, Collar, Cuff, Fabric, Uploaded, Delete
   - Shows all existing composite mappings
   - Delete removes the mapping (and optionally the image file)

---

## 8. STATE MANAGEMENT (Zustand)

### 8.1 configStore.ts (Customer)

```typescript
interface ConfigState {
  selectedCollarId: string | null;
  selectedCuffId:   string | null;
  selectedFabricId: string | null;
  compositeImageUrl: string | null;
  isLoading: boolean;

  setCollar:  (id: string) => void;
  setCuff:    (id: string) => void;
  setFabric:  (id: string) => void;
  resolveComposite: () => Promise<void>;  // calls GET /api/composites?...
}
```

`resolveComposite` is called whenever any of the three selections change. It debounces by 200ms.

### 8.2 adminStore.ts

```typescript
interface AdminState {
  token: string | null;
  setToken: (token: string | null) => void;
  isAuthenticated: () => boolean;
}
```

---

## 9. HOOKS

### useAssets.ts
```typescript
// Returns { collars, cuffs, fabrics, loading, error }
// Fetches from GET /api/collars, /api/cuffs, /api/fabrics in parallel
// Uses SWR or React Query for caching
```

### useComposite.ts
```typescript
// Takes { collarId, cuffId, fabricId }
// Returns { imageUrl, loading, notFound }
// Calls GET /api/composites?collarId=X&cuffId=Y&fabricId=Z
// Returns null imageUrl when API returns 404
```

---

## 10. DETAILED UX FLOWS

### Flow 1: Customer Configures a Shirt
1. Customer lands on `/` (Catalogue)
2. Default selections: first collar, first cuff, first fabric are auto-selected
3. System calls `GET /api/composites?collarId=C1&cuffId=U1&fabricId=F1`
4. If 200: show composite image in left panel
5. If 404: show "Preview not yet available" placeholder
6. Customer clicks a different collar card → selection updates → composite API called again → image crossfades
7. Customer clicks "Request This Shirt" → opens `mailto:bespoke@johntailor.com?subject=Custom Shirt Enquiry&body=Collar:..., Cuff:..., Fabric:...`

### Flow 2: Admin Uploads a New Collar Style
1. Admin navigates to `/admin` → redirected to `/admin/login` if no token
2. Logs in → token stored → redirected to `/admin`
3. Clicks "Collar Styles" in sidebar
4. Fills in Name: "Mandarin Collar", Description, uploads `mandarin_collar.png`
5. Clicks "Upload" → POST `/api/collars` with multipart
6. Table below refreshes showing the new entry
7. Admin navigates to "Composite Mappings" tab
8. Selects "Mandarin Collar" + "French Cuff" + "Egyptian Cotton White"
9. Uploads `composite_mandarin_french_cotton.png`
10. Clicks "Save Mapping" → POST `/api/composites`
11. Combination is now live for customer view

### Flow 3: Customer Selects Combination with No Composite
1. Selects collar + cuff + fabric with no mapping → 404 returned
2. ShirtCanvas shows: dressed shirt silhouette SVG with overlay text:
   "Preview coming soon — contact us to enquire about this combination"

---

## 11. API CLIENT (lib/api.ts)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jt_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
```

---

## 12. BACKEND IMPLEMENTATION NOTES

### Express Server Setup (server/src/index.ts)
```typescript
import express from 'express';
import cors from 'cors';
import path from 'path';
import authRoutes      from './routes/auth';
import assetsRoutes    from './routes/assets';
import compositesRoutes from './routes/composites';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

app.use('/api/auth',       authRoutes);
app.use('/api',            assetsRoutes);     // covers /collars, /cuffs, /fabrics
app.use('/api/composites', compositesRoutes);

app.listen(4000, () => console.log('JohnTailor API running on :4000'));
```

### Multer Config (middleware/upload.ts)
```typescript
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.baseUrl.includes('collar') ? 'collars'
                 : req.baseUrl.includes('cuff')   ? 'cuffs'
                 : req.baseUrl.includes('fabric')  ? 'fabrics'
                 : 'composites';
    cb(null, path.join(__dirname, `../../uploads/${folder}`));
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random()*1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

export const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
```

### JWT Auth (middleware/authMiddleware.ts)
```typescript
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(auth.slice(7), process.env.JWT_SECRET!);
    (req as any).admin = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

---

## 13. ENVIRONMENT VARIABLES

### Client (.env)
```
VITE_API_URL=http://localhost:4000
```

### Server (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/johntailor
JWT_SECRET=your-very-secret-key-change-this
CLIENT_URL=http://localhost:5173
PORT=4000
```

---

## 14. COMPONENT VISUAL SPECS (Detailed)

### Navbar (`layout/Navbar.tsx`)
- Fixed top, full width
- Background: `rgba(14,13,11,0.95)` with `backdrop-filter: blur(12px)`
- Left: JohnTailor logo — "JOHN" in `--font-display` weight 400, gold color; "TAILOR" in `--font-ui` weight 300, cream, letter-spacing 0.3em
- Right: "Our Story" link (muted), "Admin" link (muted, small)
- Bottom border: `1px solid var(--color-border)`
- Height: 72px

### Catalogue Page — Full Layout
```
[Navbar 72px fixed]

[Hero strip — 60px]
  "BESPOKE SHIRT CONFIGURATOR" in --font-ui uppercase gold, center-aligned, letter-spacing 0.25em

[Two-column grid, 60/40 split, 80px padding each side]
  [LEFT — ShirtCanvas]
    800px tall image container
    Dark surface card, rounded 8px
    Shirt image fills container (object-fit: contain)
    Gold hairline border: 1px solid rgba(201,168,76,0.2)

  [RIGHT — Selectors, sticky]
    "COLLAR STYLE" label
    Horizontal scroll row of OptionCards
    [24px gap]
    "CUFF STYLE" label
    Horizontal scroll row of OptionCards
    [24px gap]
    "FABRIC" label
    Horizontal scroll row of OptionCards (fabric shows texture swatches)
    [40px gap]
    Config summary bar
    CTA Button — "Request This Configuration"
      Gold background, dark text, full width, 48px tall, Jost font, uppercase
      Hover: gold-light background, slight shadow

[Footer — 120px]
  JohnTailor mark, tagline, contact email
  Dark background, cream muted text
```

### OptionCard Visual
```
┌─────────────────────┐
│                     │
│    [Image / Swatch] │  100px
│                     │
├─────────────────────┤
│  Classic Spread     │  50px (centered, --font-body 13px)
└─────────────────────┘
Width: 120px, Rounded: 6px
Border: 1px solid var(--color-border) default
       2px solid var(--color-gold) + box-shadow: 0 0 12px rgba(201,168,76,0.25) when selected
Transition: all 200ms ease
```

### Admin Portal Layout
```
[Top bar — brand mark + "Admin Portal" label + Logout]
[Two column: 240px left sidebar | main content area]

Sidebar links — active state: gold left border + gold text
Main content: padded cards with dark surface background

Upload Form Card:
  Padding: 32px
  Label + Input pairs stacked vertically
  Inputs: dark background (#242218), cream text, gold focus ring
  Upload button: outlined gold (border: 1px solid gold, transparent bg) → filled gold on hover

Asset Table:
  Full width
  Header row: --font-ui uppercase, muted color, 12px
  Row hover: surface-raised background
  Thumbnail: 48×48 rounded, object-cover
  Delete button: small, red text, no background
```

---

## 15. ANIMATION SPECS

| Element | Animation | Duration |
|---------|-----------|----------|
| Shirt image change | Opacity 0→1 crossfade | 300ms ease |
| OptionCard hover | scale(1.03) | 150ms ease |
| OptionCard select | border + glow appear | 200ms ease |
| Page load stagger | Each section fades up | 400ms, 100ms delay per section |
| Admin form submit | Button spinner (CSS border-radius rotation) | During request |
| Toast notification | Slide in from top-right, auto-dismiss 3s | 250ms ease |

---

## 16. SAMPLE SEED DATA

Seed these through Prisma `seed.ts` for development:

**Collar Styles**: Classic Spread, Mandarin, Button-Down, Point Collar, Cutaway
**Cuff Styles**: Single Button, French Cuff, Barrel Cuff, Convertible
**Fabrics**: Egyptian Cotton White, Royal Blue Oxford, Pale Pink Twill, Charcoal Herringbone, Navy Stripe, Cream Linen

---

## 17. PACKAGE DEPENDENCIES

### Client
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "zustand": "^4.5.0",
    "axios": "^1.6.0",
    "@tanstack/react-query": "^5.17.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

### Server
```json
{
  "dependencies": {
    "express": "^4.18.0",
    "cors": "^2.8.5",
    "multer": "^1.4.5",
    "sharp": "^0.33.0",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "@prisma/client": "^5.8.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.0",
    "@types/multer": "^1.4.0",
    "@types/jsonwebtoken": "^9.0.0",
    "@types/bcrypt": "^5.0.0",
    "prisma": "^5.8.0",
    "ts-node": "^10.9.0",
    "typescript": "^5.3.0",
    "nodemon": "^3.0.0"
  }
}
```

---

## 18. KEY IMPLEMENTATION GOTCHAS FOR COPILOT

1. **Composite uniqueness**: The `@@unique([collarId, cuffId, fabricId])` constraint in Prisma means the POST /api/composites endpoint should use `upsert` not `create` — update the image if the combination already exists.

2. **Image URL format**: Store only the filename in the DB (e.g., `123456-collar.png`), not the full URL. Construct the full URL client-side: `${VITE_API_URL}/uploads/collars/${imageUrl}`.

3. **Sharp compositing size**: All source PNGs must be the same canvas size. Resize/pad on upload using Sharp before saving: `sharp(inputBuffer).resize(1200, 1600, { fit: 'contain', background: { r:0,g:0,b:0,alpha:0 } })`.

4. **Customer route protection**: `/admin` and all `/admin/*` routes require a valid JWT stored in `localStorage` under key `jt_admin_token`. Use a `<ProtectedRoute>` wrapper component.

5. **CORS**: Set `CLIENT_URL` precisely. In development: `http://localhost:5173`. In production: your actual domain.

6. **Default selection**: On Catalogue load, auto-select `collars[0]`, `cuffs[0]`, `fabrics[0]` so there's always a default composite shown.

7. **Mobile horizontal scroll**: The OptionCard rows must use `overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch` with `scrollbar-width: none` to hide the browser scrollbar.

8. **Fallback compositing**: If using Sharp fallback (no pre-mapped image), generate the composite on-demand and cache to disk with key `${collarId}_${cuffId}_${fabricId}.png`. Check if cached file exists before re-compositing.

---

## 19. FOLDER STRUCTURE TO CREATE FIRST

Run these commands to scaffold:
```bash
# Create upload folders
mkdir -p server/uploads/{collars,cuffs,fabrics,composites}

# Initialize Prisma
cd server && npx prisma init

# Run migrations after writing schema
npx prisma migrate dev --name init

# Seed admin user (run seed.ts)
npx prisma db seed
```

---

## 20. ADMIN SEED USER

```typescript
// server/src/prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('johntailor2024', 12);
  await prisma.adminUser.upsert({
    where:  { username: 'admin' },
    update: {},
    create: { username: 'admin', passwordHash: hash },
  });
  console.log('Admin seeded: admin / johntailor2024');
}

main().finally(() => prisma.$disconnect());
```

Default admin credentials: `admin` / `johntailor2024` — **change before production.**

---

*End of JohnTailor Copilot Context Document*
*Version 1.0 — Generated for full-stack build handoff*
