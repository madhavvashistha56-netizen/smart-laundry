# Smart Laundry Management App

A full-stack MVP for laundry owners, staff and customers.

## Stack
- Web: HTML, CSS, vanilla JavaScript
- Android: Flutter/Dart
- API: Node.js + Express
- Database: PostgreSQL
- Auth: JWT + role-based middleware
- QR: `qrcode` generation and Flutter `mobile_scanner` scanning

## Features included
- Registration/login for owner, staff and customer
- Role-aware dashboard
- Customer and service management
- Order/garment intake with counts and optional photo URL
- Job workflow: received -> washing -> drying -> ironing -> quality_check -> ready -> completed
- Pickup/delivery slot fields
- Invoice totals, payments and outstanding balance
- QR bag label generation and scan endpoint
- Search and order status tracking
- Overdue-order endpoint
- Damage/missing item log
- PostgreSQL schema and seeded demo services
- Responsive web client and Flutter Android client

## Requirements
- Node.js 20+
- PostgreSQL 14+
- Flutter stable
- Android Studio / Android SDK

## 1. Start backend
```bash
cd backend
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET in .env
npm install
npm run db:init
npm run dev
```
API runs at `http://localhost:4000`.

Create an owner account using `/api/auth/register`. The first account can be registered as `owner`.
For safety, registration role is restricted to `customer` by default. To create an owner, set `ALLOW_OWNER_SIGNUP=true` temporarily in `.env`, register, then set it back to false. Staff accounts are created by an authenticated owner using `POST /api/users`.

## 2. Start web app
Serve the `web` folder using any static server:
```bash
cd web
python -m http.server 5500
```
Open `http://localhost:5500`. Set `API_BASE` in `web/js/config.js` if needed.

## 3. Run Android
```bash
cd android
flutter pub get
flutter run
```
For Android emulator, API base URL is `http://10.0.2.2:4000/api`.
For a physical phone, replace it with your computer's LAN IP, e.g. `http://192.168.1.5:4000/api`, and allow port 4000 through the firewall.

## Demo workflow
1. Register a customer or owner.
2. Owner creates services and staff accounts.
3. Create a laundry order with garment lines.
4. Open order detail and generate QR bag label.
5. Staff advances status through processing stages.
6. Customer tracks the order and owner records payment.
7. Mark completed at handover; verify garment counts.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/users`
- `GET/POST/PUT/DELETE /api/services`
- `GET/POST /api/customers`
- `GET/POST /api/orders`, `GET/PUT /api/orders/:id`
- `PATCH /api/orders/:id/status`
- `POST /api/orders/:id/payments`
- `POST /api/orders/:id/damage`
- `GET /api/orders/:id/qr`, `GET /api/track/:trackingCode`
- `GET /api/reports/overdue`

## Security notes
This is a functional educational MVP, not a production-certified deployment. Before real customer data:
- Use HTTPS and a managed secrets store.
- Set a strong unique JWT secret.
- Add rate limiting, email/phone verification, backups and audit monitoring.
- Store uploads in private object storage; validate MIME type and size.
- Review authorization and privacy requirements.
- Never commit `.env`.
