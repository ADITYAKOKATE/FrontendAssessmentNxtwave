# Go Business — Referral Dashboard

A secure, responsive referral management dashboard built for the NxtWave Frontend Assessment.

## 🔗 Live Demo
Deployed on Vercel.

---

## 📋 Features

- **Authentication** — JWT-based login with cookie storage (`jwt_token`)
- **Protected Routes** — Unauthenticated users are redirected to `/login`
- **Referral Dashboard** — Overview metrics, service summary, referral link/code sharing
- **Referrals Table** — Search, sort by date (newest/oldest), client-side pagination (10 rows/page)
- **Referral Detail** — Full info page per referral partner
- **404 Page** — Clean not-found page, accessible without auth
- **Responsive Design** — Works across desktop and tablet

---

## 🛠 Tech Stack

| Layer | Tool |
|---|---|
| Framework | React 19 + Vite |
| Routing | react-router-dom v7 |
| Auth Cookies | js-cookie |
| Styling | Vanilla CSS (custom properties) |
| Font | Inter (Google Fonts) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18

### Install & Run

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

---

## 🔐 Test Credentials

```
Email:    admin@example.com
Password: admin123
```

---

## 📁 Project Structure

```
src/
├── App.jsx                    # BrowserRouter + all routes
├── main.jsx                   # Renders <App /> only
├── index.css                  # Global design system (CSS variables)
├── components/
│   ├── Navbar.jsx             # Top navbar with logout
│   ├── ProtectedRoute.jsx     # Cookie-based auth guard
│   ├── MetricCard.jsx         # Overview metric card
│   └── Pagination.jsx         # Client-side pagination
└── pages/
    ├── Login.jsx              # /login
    ├── Dashboard.jsx          # / (protected)
    ├── ReferralDetail.jsx     # /referral/:id (protected)
    └── NotFound.jsx           # * (public 404)
```

---

## 🌐 API Endpoints

| Purpose | Request |
|---|---|
| Login | `POST /api/auth/signin` |
| All referrals | `GET /api/referrals` |
| Search | `GET /api/referrals?search=<term>` |
| Sort | `GET /api/referrals?sort=asc\|desc` |
| Detail | `GET /api/referrals?id=<id>` |

Base URL: `https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com`

---

## 📄 Route Structure

| Route | Type | Description |
|---|---|---|
| `/login` | Public | Login page |
| `/` | Protected | Referral Dashboard |
| `/referral/:id` | Protected | Referral Detail |
| `/dashboard/referrals` | Protected | Redirects to `/` |
| `*` | Public | 404 Not Found |

---

© 2024 Go Business
