# 🏥 AIDEOWS v2 — Full Stack
## AI Disease Outbreak Early Warning System

> **MCA Major Project** · React 18 + Vite + Express + JWT + Claude AI

---

## 📁 Project Structure

```
aideows/
├── backend/                    ← Node.js + Express API server
│   ├── server.js               ← Main entry point
│   ├── data.js                 ← In-memory data store (users, alerts, diseases…)
│   ├── .env.example            ← Environment variables template
│   ├── package.json
│   └── routes/
│       ├── auth.js             ← POST /api/auth/login · GET /api/auth/me
│       ├── alerts.js           ← GET/POST/ACK/DELETE /api/alerts
│       ├── cases.js            ← POST /api/cases (+ threshold engine FR-04)
│       ├── data.js             ← diseases, countries, vaccination, outbreaks, analytics
│       ├── ai.js               ← Claude API proxy (chat, brief, symptom, medicine, WHO)
│       └── misc.js             ← reports log, admin stats, user management
│
└── frontend/                   ← React 18 + Vite SPA
    ├── index.html
    ├── vite.config.js          ← Proxy /api → localhost:5000
    ├── package.json
    └── src/
        ├── main.jsx            ← Entry point
        ├── App.jsx             ← Router + global state
        ├── styles/global.css
        ├── hooks/
        │   └── useAuth.jsx     ← AuthContext + JWT management
        ├── utils/
        │   └── api.js          ← All API calls (auth, alerts, cases, ai, data…)
        ├── components/
        │   ├── Layout.jsx      ← Sidebar + topbar shell
        │   └── UI.jsx          ← Badge, Card, StatCard, Toast, Skel, rclr
        └── pages/
            ├── LoginPage.jsx
            ├── OverviewPage.jsx
            ├── AlertsPage.jsx
            ├── ChatbotPage.jsx
            ├── DoctorPage.jsx      ← Case reporter + threshold engine
            ├── DataPages.jsx       ← DiseasesPage + CountriesPage
            └── AnalyticsPages.jsx  ← Analytics, ML, Reports, Admin, Settings
```

---

## 🚀 Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set:
#   JWT_SECRET=<64-char random string>
#   ANTHROPIC_API_KEY=sk-ant-api03-...

npm install
npm run dev        # starts on http://localhost:5000
```

Generate a JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # starts on http://localhost:3000
```

Open **http://localhost:3000**

---

## 🔑 Demo Credentials

| Role         | Email                   | Password      | Access                            |
|--------------|-------------------------|---------------|-----------------------------------|
| Super Admin  | admin@aideows.in        | Admin@1234    | All 17 pages                      |
| Doctor       | doctor@aideows.in       | Doctor@1234   | Clinical + monitoring (no admin)  |
| Nurse        | nurse@aideows.in        | Nurse@1234    | Clinical pages only               |
| Analyst      | analyst@aideows.in      | Analyst@1234  | Analytics + ML + reports          |
| Patient      | patient@aideows.in      | Patient@1234  | Overview + symptom + portal       |

---

## 🌐 API Reference

### Auth
| Method | Path                  | Description                  | Auth |
|--------|-----------------------|------------------------------|------|
| POST   | `/api/auth/login`     | Login → JWT token            | No   |
| GET    | `/api/auth/me`        | Get current user             | Yes  |
| POST   | `/api/auth/logout`    | Logout                       | Yes  |

### Alerts
| Method | Path                    | Description                   | Auth |
|--------|-------------------------|-------------------------------|------|
| GET    | `/api/alerts`           | List alerts (filter, unacked) | Yes  |
| POST   | `/api/alerts`           | Create alert                  | Yes  |
| POST   | `/api/alerts/:id/ack`   | Acknowledge alert             | Yes  |
| DELETE | `/api/alerts/:id`       | Delete alert (superadmin)     | Yes  |

### Cases
| Method | Path               | Description                          | Auth |
|--------|--------------------|--------------------------------------|------|
| POST   | `/api/cases`       | Submit case report + threshold check | Yes  |
| GET    | `/api/cases`       | List cases (admin/analyst/doctor)    | Yes  |
| GET    | `/api/cases/stats` | 7-day stats + top disease            | Yes  |

### Data
| Method | Path               | Description               | Auth |
|--------|--------------------|---------------------------|------|
| GET    | `/api/diseases`    | Disease library (?q=&cat=)| Yes  |
| GET    | `/api/countries`   | Global burden data        | Yes  |
| GET    | `/api/vaccination` | Vaccine tracker data      | Yes  |
| GET    | `/api/outbreaks`   | Outbreak clusters         | Yes  |
| GET    | `/api/analytics`   | Chart time-series data    | Yes  |

### AI (Claude Proxy)
| Method | Path                | Description                    | Auth |
|--------|---------------------|--------------------------------|------|
| POST   | `/api/ai/chat`      | Chatbot (history-aware)        | Yes  |
| POST   | `/api/ai/brief`     | AI outbreak situation brief    | Yes  |
| POST   | `/api/ai/symptom`   | Symptom analysis               | Yes  |
| POST   | `/api/ai/medicine`  | Medicine lookup                | Yes  |
| GET    | `/api/ai/who-rss`   | WHO RSS feed proxy             | Yes  |
| GET    | `/api/ai/who-feed`  | WHO feed via Claude AI         | Yes  |

### Reports & Admin
| Method | Path                  | Description            | Auth |
|--------|-----------------------|------------------------|------|
| GET    | `/api/reports`        | Report log             | Yes  |
| POST   | `/api/reports`        | Log generated report   | Yes  |
| GET    | `/api/admin/users`    | User list (superadmin) | Yes  |
| GET    | `/api/admin/stats`    | System stats           | Yes  |

---

## 🧬 Threshold Engine (FR-04)

When a case is submitted via `POST /api/cases`, the backend:

1. Looks up cases from the same **district + disease** in the last **6 hours**
2. Computes a risk score using the FR-04 formula:
   ```
   score = cases × 0.4 + severity × 0.3 + social × 0.2 + baseline × 0.1
   ```
3. Maps score to level: ≥85 → Red, ≥65 → Orange, ≥40 → Yellow
4. If score ≥ 40 and no duplicate auto-alert exists, **fires a threshold alert** automatically
5. Returns the alert in the API response so the frontend can display it instantly

**Demo:** Submit 2+ cases of `Dengue Fever` from district `Mumbai` with severity `Severe` → orange/red alert fires.

---

## 🤖 Claude AI Integration

All AI calls are proxied through the backend — **the API key never touches the browser**.

```
Browser → POST /api/ai/chat → Express → Anthropic API → Response
```

The AI system uses model `claude-sonnet-4-20250514` and is configured as:
> *"You are AIDEOWS AI, a clinical decision support assistant embedded in a disease outbreak early warning system…"*

**Features:**
- 💬 **Chatbot** — full conversation history, health domain context
- 📋 **Outbreak Brief** — generates situation summaries from live alert data
- 🔬 **Symptom Checker** — differential diagnosis for Indian epidemiological context
- 💊 **Medicine Lookup** — pharmacology reference
- 🌍 **WHO Feed** — fallback to Claude when RSS is unavailable

---

## 🛡 Security

- **JWT tokens** expire in 8 hours, stored in `localStorage`
- **bcrypt** password hashing (10 rounds)
- **Helmet.js** security headers
- **CORS** restricted to configured client origin
- **Rate limiting**: 200 req/15min global, 30 req/min for AI endpoints
- **Role-Based Access Control** (5 roles) enforced on every route
- **API key** stays server-side only — never exposed to browser

---

## 🗄 Database Migration (Production)

The backend currently uses **in-memory arrays** that reset on restart. For production:

### PostgreSQL Schema (key tables)
```sql
CREATE TABLE users (
  id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  avatar VARCHAR(5),
  color VARCHAR(10),
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE alerts (
  id SERIAL PRIMARY KEY,
  level VARCHAR(10) NOT NULL,
  disease VARCHAR(100) NOT NULL,
  zone VARCHAR(100) NOT NULL,
  risk_score INT,
  cases INT DEFAULT 0,
  message TEXT,
  acknowledged BOOLEAN DEFAULT FALSE,
  acked_by VARCHAR(100),
  acked_at TIMESTAMPTZ,
  auto_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE case_reports (
  id VARCHAR(20) PRIMARY KEY,
  age INT, gender VARCHAR(10),
  district VARCHAR(100), state VARCHAR(100),
  onset DATE, complaint TEXT,
  temp NUMERIC, spo2 NUMERIC, bp VARCHAR(20), pulse INT,
  severity VARCHAR(20), disease VARCHAR(100), icd VARCHAR(10),
  case_type VARCHAR(20), findings TEXT, treatment TEXT, followup TEXT,
  submitted_by VARCHAR(100),
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 📦 Build for Production

```bash
# Frontend build
cd frontend
npm run build          # outputs to frontend/dist/

# Serve dist from Express (add to server.js):
# app.use(express.static(path.join(__dirname, '../frontend/dist')))
# app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/dist/index.html')))

# Backend production start
cd backend
NODE_ENV=production node server.js
```

---

## 📋 Pages Inventory

| Page              | Route       | Description                                   |
|-------------------|-------------|-----------------------------------------------|
| Overview          | overview    | KPIs, 14-day trend, AI brief, WHO preview     |
| Alerts            | alerts      | Alert list with ACK, filter, auto-alerts      |
| Outbreak Map      | map         | SVG world map with risk bubbles               |
| WHO Live Feed     | who         | WHO Disease Outbreak News (RSS + AI fallback) |
| Symptom Checker   | symptom     | AI differential diagnosis                     |
| Medicine Lookup   | medicine    | Claude pharmacology reference                 |
| Case Reporter     | doctor      | 4-step case form + threshold engine           |
| Patient Portal    | patient     | Health history, vitals, vaccines              |
| Disease Library   | diseases    | 12 diseases with radar charts                 |
| Global Burden     | countries   | 20 countries, DALYs, vaccination coverage     |
| Vaccination       | vaccination | 12 vaccines × 12 states coverage tracker      |
| Outbreak Invest.  | outbreak    | 8 clusters, contact tracing, R0               |
| AI Assistant      | chatbot     | Claude chatbot via backend proxy              |
| Analytics         | analytics   | 30-day trends, weekly, age distribution       |
| ML Predictions    | ml          | F1/AUC metrics, PSI drift, model registry     |
| Reports           | reports     | PDF export via jsPDF                          |
| Admin Panel       | admin       | User management, system stats                 |
| Settings          | settings    | Profile, security, privacy, about             |

---

## 🔧 Environment Variables

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=<64-char hex string>
ANTHROPIC_API_KEY=sk-ant-api03-...
CLIENT_ORIGIN=http://localhost:3000
WHO_FETCH_TIMEOUT=8000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

---

*AIDEOWS v2 · MCA Major Project · 2025*
