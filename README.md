# AKSA Blooms — Gifting & Flower Customization Shop

Production-ready full-stack app: premium React storefront + Express API + PostgreSQL (Prisma) + Cloudinary + Razorpay (test) + COD.

## Stack

| Layer    | Tech                                      |
| -------- | ----------------------------------------- |
| Frontend | React (Vite), Tailwind CSS, Framer Motion |
| Backend  | Node.js, Express.js                       |
| Database | PostgreSQL, Prisma ORM                    |
| Auth     | JWT (USER / ADMIN)                        |
| Images   | Cloudinary                                |
| Payments | Razorpay (test) + Cash on Delivery        |

## Project layout

```
aksa/
├── backend/          # Express API, Prisma schema, seed
├── frontend/         # Vite + React SPA
└── README.md
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Cloudinary account (for admin image uploads)
- Razorpay test keys (optional; COD works without)

## Backend setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example` and set:

- `DATABASE_URL` — PostgreSQL connection string  
  Example: `postgresql://USER:PASSWORD@localhost:5432/aksa_shop?schema=public`
- `JWT_SECRET` — long random string
- `CLIENT_URL` — frontend origin (e.g. `http://localhost:5173`)
- Cloudinary: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Razorpay: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

Run migrations and generate Prisma Client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Seed demo data (products + admin user):

```bash
npm run seed
```

- Admin login: `admin@aksa.com` / `Admin@123`

Start API:

```bash
npm run dev
```

API base: `http://localhost:5000/api`

## Frontend setup

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

- `VITE_API_URL` — same host as API (e.g. `http://localhost:5000`)
- `VITE_RAZORPAY_KEY_ID` — Razorpay **Key ID** (test mode)

Start dev server:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Production build

```bash
cd frontend && npm run build
```

Serve `frontend/dist` behind your CDN or static host; point `VITE_API_URL` / env to your deployed API.

## Features (checklist)

- **Customer:** hero home, featured products, categories, testimonials, shop filters/search/sort, product detail with zoom + customization, bouquet builder with live total + save + cart, cart, checkout (Razorpay + COD), account orders + saved addresses.
- **Admin:** dashboard (orders, revenue, recent orders), product CRUD + Cloudinary uploads, orders list + status pipeline, users list.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/addresses`
- `GET /api/products`, `/featured`, `/categories/all`, `/slug/:slug`, `GET /:id`, admin `POST/PUT/DELETE`
- `POST /api/orders`, `POST /api/orders/verify-payment`, `GET /api/orders/mine`, admin `GET /api/orders`, `PATCH /api/orders/:id/status`
- `POST /api/bouquets`, `GET /api/bouquets/mine`
- `GET /api/admin/dashboard`, `GET /api/admin/users`

## License

Proprietary — client project.
