# 🚆 Railway Ticket Booking System

Book train tickets online in a few simple steps — search your train, pick your
seats, pay securely, and get your ticket. One website for passengers, operators,
and administrators.

<p>
  <a href="https://railway-ticket-system-one.vercel.app/"><strong>🌐 Visit the live website → railway-ticket-system-one.vercel.app</strong></a>
</p>

---

## 📖 What is this?

This project is a complete railway ticket booking platform. Passengers can find
trains, choose seats on a visual seat map, hold them for a limited time while
completing checkout, and pay online. A ticket is issued **only after the payment
is verified on the server** — so a booking can never be confirmed by a browser
redirect alone.

Staff (Operators and Admins) get their own dashboards to follow bookings,
payments, users, and the train catalogue. The dashboards are fully responsive:
tables turn into easy-to-read cards on phones and tablets, with a bottom
navigation bar on mobile.

## ✨ Features

### For passengers

- 🔍 **Search trains** by route and date
- 💺 **Visual seat map** — pick seats by class and coach, with live availability
- ⏱️ **Seat hold with countdown** — your seats are locked while you check out
- 🧾 **Passenger details + booking review** before paying
- 💳 **Secure online payment** via SSLCommerz, verified server-side
- 🎫 **My Tickets, My Bookings & Payments** pages in your account
- 🤖 **AI assistant** (signed-in users) for fares, schedules, and bookings help
- 📱 **Mobile-friendly** design with cards and a bottom navigation bar

### For operators

- 📊 Dashboard overview: bookings, holds, and payment activity
- 🎟️ Booking list with search, filters, and cancellations

### For administrators

- 📊 Overview dashboard with key figures, trends, and recent activity
- 🎟️ Full booking management (including amounts and cancellations)
- 👥 User & role management (Passenger / Operator / Admin)
- 🚆 Train catalogue: add, edit, activate/deactivate, and delete trains

## 👥 Who can use this system?

There are exactly **three roles**. You get one when you register — new accounts
always start as **Passenger**; only an Admin can promote someone.

| Role | What they can do |
| --- | --- |
| **Passenger** | Search, book and pay for tickets; view bookings, tickets, and payments |
| **Operator** | Follow operations: overview figures and bookings (amounts hidden) |
| **Admin** | Everything: bookings with amounts, users & roles, train catalogue |

> 🔒 Prices are always calculated by the server. The website never trusts
> prices, roles, or payment status sent from the browser.

## 🧭 How booking works

1. **Search** — choose your route and travel date.
2. **Pick seats** — open a train and select seats on the seat map.
3. **Hold** — your seats are reserved for you while a countdown timer runs.
4. **Passenger details** — enter traveller information.
5. **Review & pay** — check the journey summary and pay securely with SSLCommerz.
6. **Ticket issued** — after the server verifies your payment, your ticket
   appears under **My Tickets** with your booking reference and seat numbers.

If the timer runs out before payment, the hold expires and the seats are
released for other passengers.

## 🛠️ Technology used

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| Backend | Express 5, Node.js, TypeScript |
| Database | MongoDB Atlas with the **native** MongoDB driver (no ODM) |
| Authentication | Better Auth (secure session cookies) |
| Payments | SSLCommerz (server-side verification, idempotent callbacks) |
| Validation | Zod on the server |
| AI assistant | Groq (OpenAI-compatible chat completions) |
| Hosting | Vercel (frontend and backend deployed separately) |

## 🗂️ Project structure

```text
ticket-platform/
├── frontend/web/   ← the website (Next.js) — what visitors see
├── backend/        ← the API (Express) — data, auth, bookings, payments
└── docs/           ← requirements, architecture, design & planning documents
```

The frontend and backend are **separate applications**. The browser talks to
the API only through the frontend's same-origin proxy (`/api/v1/...`), so no
API address ever leaks into the client code.

## 🚀 Run it locally

You need [Node.js](https://nodejs.org/) and a
[MongoDB Atlas](https://www.mongodb.com/atlas) database (free tier is fine).

### 1. Backend (API on port 5000)

```bash
cd backend
npm install
```

Create `backend/.env` with at least:

```env
MONGODB_URI=mongodb+srv://...          # your Atlas connection string
BETTER_AUTH_SECRET=                    # at least 32 random characters
BETTER_AUTH_URL=http://localhost:5000
FRONTEND_ORIGIN=http://localhost:3000
```

Optional: `BACKEND_PUBLIC_URL`, `TRUST_PROXY=1`, `SSLCOMMERZ_STORE_ID` +
`SSLCOMMERZ_STORE_PASSWORD` (+ `SSLCOMMERZ_STORE_IS_LIVE=true` only for real
payments), `GROK_API_KEY` for the AI assistant / `GROK_MODEL` (optional,
default `openai/gpt-oss-120b`).

```bash
npm run dev        # starts the API with auto-reload
npm run typecheck  # type-check the backend
```

### 2. Frontend (website on port 3000)

```bash
cd frontend/web
npm install
```

Create `frontend/web/.env.local`:

```env
BACKEND_URL=http://localhost:5000
```

```bash
npm run dev        # the website
npm run lint       # lint checks
npm run typecheck  # type-check the frontend
npm run build      # production build
```

> ℹ️ There is currently **no automated test suite** in either app — use the
> typecheck, lint, and build commands above to verify your changes.

## ❓ Frequently asked questions

**Is the payment real?**
Payments run through SSLCommerz. In sandbox mode no real money moves; with live
store credentials the same flow takes real payments. Either way, a ticket is
only issued after server-side verification.

**When do I get my ticket?**
Immediately after your payment is verified — find it in **My Tickets**. Show
the booking reference and a photo ID when boarding. Duplicate payment
notifications are handled safely, so you will never be charged twice for one
booking.

**What happens if I close the page during checkout?**
Your seats stay held only until the countdown ends; after that they are
released automatically. Your unpaid booking remains visible under
**My Bookings** until it expires.

**Can I choose any seat?**
You can choose any *available* seat on the seat map. Availability is checked
again by the server at hold time, so two passengers can never book the same
seat for the same journey.

## 📚 Documentation

The full design and planning baseline lives in [`docs/`](docs/):

- `docs/requirements/` — what the system must do
- `docs/architecture/` — how it is built
- `docs/database/` & `docs/api/` — data model and API contract
- `docs/design/` — design system and screen specifications
- `docs/agile/` — user stories, backlog, and development instructions

Contributors: please read [`AGENTS.md`](AGENTS.md) and
[`docs/agile/development-instructions.md`](docs/agile/development-instructions.md)
before changing code.

---

Made with ❤️ for passengers — **book your journey at
[railway-ticket-system-one.vercel.app](https://railway-ticket-system-one.vercel.app/)**.
