# OpsPulse — Cloud Service Health & Incident Command Center

**Live Demo:** https://opspulse-mern.onrender.com  
**Health Check API:** https://opspulse-mern.onrender.com/api/health  
*(Note: Hosted on Render Free tier—initial cold-start request after inactivity may take ~45–50 seconds.)*

OpsPulse is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built to help engineering and DevOps teams track microservice health, manage production incidents, record investigation timelines, and monitor fleet reliability metrics from a single dashboard.

---

## Features & Functionality

- **Fleet Telemetry Overview:** Live KPI cards displaying monitored services, active incidents (with P1/P2 breakdown), average fleet uptime, average p95 latency, and Mean Time to Resolve (MTTR).
- **Service Inventory Management:** Register, edit, filter (by environment, health status, or keyword), quick-toggle status (`operational`, `degraded`, `outage`, `maintenance`), and safely delete services (blocks accidental deletion when linked incidents exist unless `?force=true` is confirmed).
- **Incident Lifecycle & Timeline Tracking:** Report incidents linked to a registered service, filter by severity (`P1`–`P4`), status (`open`, `investigating`, `mitigated`, `resolved`), or service, update resolution notes, and append timestamped investigation updates to an audit timeline.
- **Validation & Error Handling:** Request payload validation via **Zod** middleware, Mongoose schema validation, duplicate slug detection (`409 Conflict`), invalid ObjectId handling (`400 Bad Request`), missing resource responses (`404 Not Found`), and centralized Express error formatting.
- **Automated API Integration Tests:** **Jest + Supertest** test suite verifying `/api/health`, Service CRUD + validation, Incident timeline workflow + deletion guards, dashboard aggregation, and 404 handling.

---

## Technologies Used

- **Database:** MongoDB (`mongoose` ODM)
- **Backend:** Node.js (ESM), Express.js 5, Zod, CORS, Morgan, dotenv
- **Frontend:** React 18, Vite 6, Fetch API, custom responsive CSS
- **Testing:** Jest 30, Supertest 7

---

## Application Architecture

```text
opspulse-mern/
├── client/                         # React.js + Vite frontend
│   ├── src/
│   │   ├── api/client.js           # Centralized API client & error normalization
│   │   ├── components/
│   │   │   ├── KpiBar.jsx          # Fleet summary KPI cards
│   │   │   ├── IncidentsPanel.jsx  # Filterable incident table
│   │   │   ├── IncidentFormModal.jsx
│   │   │   ├── IncidentDetailDrawer.jsx
│   │   │   ├── ServicesPanel.jsx   # Service cards & quick status updates
│   │   │   └── ServiceFormModal.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── vite.config.js              # Proxies /api to http://localhost:5000 in dev
├── server/                         # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/                 # env.js & db.js
│   │   ├── controllers/            # serviceController, incidentController, dashboardController
│   │   ├── middleware/             # validate.js & errorHandler.js
│   │   ├── models/                 # Service.js & Incident.js (Mongoose schemas)
│   │   ├── routes/                 # healthRoutes, serviceRoutes, incidentRoutes, dashboardRoutes
│   │   ├── validators/             # Zod schemas
│   │   ├── utils/                  # AppError.js
│   │   ├── app.js                  # Express app factory (testable without listening)
│   │   ├── server.js               # Entry point
│   │   └── seed.js                 # Sample services & incidents seeder
│   ├── tests/
│   │   └── api.test.js             # Jest + Supertest integration suite
│   └── .env.example
└── README.md
```

### API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API & MongoDB connection health check |
| `GET` | `/api/dashboard/summary` | Aggregated fleet KPIs and recent incidents |
| `GET` | `/api/services` | List services (`?environment=`, `?status=`, `?search=`) |
| `GET` | `/api/services/:id` | Get a service and its recent incidents |
| `POST` | `/api/services` | Register a new service |
| `PATCH` | `/api/services/:id` | Update service details or health status |
| `DELETE` | `/api/services/:id` | Delete service (`409` if linked incidents exist unless `?force=true`) |
| `GET` | `/api/incidents` | List incidents (`?status=`, `?severity=`, `?service=`, `?search=`) |
| `GET` | `/api/incidents/:id` | Get full incident details and timeline |
| `POST` | `/api/incidents` | Report a new incident linked to a service |
| `PATCH` | `/api/incidents/:id` | Update status, severity, assignee, or resolution notes |
| `POST` | `/api/incidents/:id/notes` | Append a timeline update to an incident |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

---

## Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Clone & Configure Backend
```bash
git clone https://github.com/Dharamveer-A/opspulse-mern.git
cd opspulse-mern/server
npm install
cp .env.example .env
```

Update `server/.env` if using a custom MongoDB URI:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/opspulse
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 2. Configure Frontend
```bash
cd ../client
npm install
cp .env.example .env
```

---

## Running the Application

1. **Seed sample data (optional):**
   ```bash
   cd server
   npm run seed
   ```
2. **Start the backend API:**
   ```bash
   cd server
   npm run dev
   ```
3. **Start the React frontend:**
   ```bash
   cd client
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

### Running Automated Tests
Make sure MongoDB is running, then from `server/`:
```bash
npm test
```
*(Tests use a separate `opspulse_test` database so development data in `opspulse` is preserved.)*

---

## Known Limitations

- **No authentication / RBAC:** Designed as a single-workspace operations dashboard within the 72-hour scope; `assignee` and `actor` are free-text fields rather than authenticated user accounts.
- **Polling / manual refresh vs. WebSockets:** Updates reflect on user action or page refresh rather than live WebSocket push notifications.
- **No automated external health probes:** Service `uptimePct` and `latencyMs` are managed via API/UI rather than scheduled background HTTP pings.

---

## Screenshots & Demo

![OpsPulse Incidents Dashboard](./docs/screenshots/dashboard-incidents.png)

*Live deployment:* https://opspulse-mern.onrender.com

---

## Free Cloud Hosting Deployment

OpsPulse includes [`render.yaml`](./render.yaml) and [`client/vercel.json`](./client/vercel.json) for zero-cost deployment:

### Option A: Single-Service Free Hosting (Render + MongoDB Atlas)
1. Create a free **MongoDB Atlas M0** cluster and copy the connection string (`MONGO_URI`).
2. Push this repository to GitHub (`https://github.com/Dharamveer-A/opspulse-mern`).
3. On **Render**, click **New -> Blueprint** (or **New -> Web Service**), connect this repo, and set:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Environment Variables:**
     - `NODE_ENV=production`
     - `SERVE_CLIENT=true`
     - `AUTO_SEED_IF_EMPTY=true`
     - `MONGO_URI=<your-atlas-connection-string>`
     - `CLIENT_URL=*`

### Option B: Split Hosting (Vercel Frontend + Render Backend)
- Deploy `client/` to **Vercel** with `VITE_API_BASE_URL=https://<your-render-api>.onrender.com/api`.
- Deploy `server/` to **Render** with `CLIENT_URL=https://<your-vercel-app>.vercel.app`.

---

## AI Development Experience (Code0)

During development and verification, the **Code0 (CodeZero) VS Code Extension** (`frigga.code0` v2.3.2, running on `OpenRouter - Auto (free)` inside VS Code `1.150.0`) was used across `opspulse-mern`:

1. **Cross-File Validation & Error-Handling Trace (`CodeZero: Chat`)**
   - *Task:* Verified how `POST /api/incidents` validates input, handles nonexistent `service` references, and formats API errors.
   - *How Code0 helped:* Traced the flow from Zod format validation (`z.string().trim().regex(objectIdRegex)`), to `Service.findById(req.body.service)` in `server/src/controllers/incidentController.js`, through `AppError('Referenced service not found', 404)` and `server/src/middleware/errorHandler.js`.
   - *Independent verification:* Checked `incidentController.js` line 38 and confirmed Supertest passes `404` and `{ success: false, error: { message: 'Referenced service not found' } }` in `server/tests/api.test.js`.
   - *Outcome:* Confirmed consistent 400 vs. 404 error behavior end-to-end.

2. **Express Route Discovery (`CodeZero: Functions`)**
   - *Task:* Audited all backend API endpoints and module groupings across `server/src/routes`.
   - *How Code0 helped:* Detected `7 FEATURES · EXPRESS/FASTIFY` and enumerated all `13 routes` across the 4 route files (`healthRoutes`, `serviceRoutes`, `incidentRoutes`, `dashboardRoutes`).
   - *Independent verification:* Counted endpoints across `server/src/routes/*.js` (`1 + 5 + 6 + 1 = 13`) and verified every endpoint in Jest/Supertest.
   - *Outcome:* Verified complete route coverage with zero orphan route files.

3. **Client-Server Module Topology (`CodeZero: Graph`)**
   - *Task:* Inspected module coupling across `client/` and `server/src/` before deploying to Render.
   - *How Code0 helped:* Visualized `12 nodes` and `14 edges` cleanly separated into `client` (`components`, `client/src`, `api`) and `server` (`routes`, `controllers`, `validators`, `models`, `middleware`, `utils`, `config`, `data`).
   - *Independent verification:* Confirmed unidirectional layering (`routes -> validators/controllers -> models/utils`) with no circular imports, and built `client/` cleanly via `vite build`.
   - *Outcome:* Confirmed clean separation of concerns for single-service production bundling.

4. **Commit & Diff Auditing (`CodeZero: Git Tree`)**
   - *Task:* Reviewed the initial implementation commit (`325a99f`) and README/deployment updates (`cbd5812`) before verifying Render deployment.
   - *How Code0 helped:* Displayed branch graph (`main` / `origin/main`) and inspected all `43 files changed` (`+4879 -3`) with file-level additions (`client/src/App.jsx`, `render.yaml`, `server/src/`).
   - *Independent verification:* Ran `git status` and confirmed `.env` and `node_modules/` remained excluded via `.gitignore`.
   - *Outcome:* Clean repository history pushed to GitHub.

5. **Session Recovery & Quota Awareness (`CodeZero: Chat` + `Session Usage`)**
   - *Task:* Tested multi-turn follow-up context and monitored token/request budget (`42 of 50` free OpenRouter requests used; `301k` tokens tracked in `Session Usage`).
   - *How Code0 helped:* Retained follow-up context cleanly in a fresh session (`4s · 18k tokens`) after an earlier long planning session hit an OpenRouter `400` malformed `tool_calls` JSON error.
   - *Independent verification:* Opened a fresh session (`+`), re-ran the `POST /api/incidents` follow-up query, and verified accurate line-level citations.
   - *Outcome:* Documented clean session-reset recovery and verified follow-up accuracy.
