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

> *Capture additional screenshots (Services Inventory & Incident Timeline Drawer) or a live hosted URL once deployed.*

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

During development, the **Code0 (CodeZero) VS Code Extension** (`frigga.code0`) was used inside VS Code alongside manual verification.

> **[TODO before final push]:** Complete 3–5 real Code0 interactions in VS Code on this repository (using `CodeZero: Chat`, `CodeZero: Graph`, `CodeZero: Functions`, or `CodeZero: Git Tree`) and replace the template notes below with your exact verified observations.

1. **Repository & Architecture Exploration (`CodeZero: Chat` / `CodeZero: Graph`)**
   - *Task:* Explored the `server/src` module layout and traced how routes connect to controllers, Zod validators, and Mongoose models.
   - *How Code0 helped:* Summarized cross-file imports and verified request flow from `app.js` -> `routes/` -> `controllers/`.
   - *Independent verification:* Checked route paths and middleware order directly in `server/src/app.js` and ran `npm test`.
   - *Outcome:* Confirmed clean separation of concerns without circular imports.

2. **Schema & Validation Cross-Check (`CodeZero: Functions`)**
   - *Task:* Reviewed `createIncident` and `updateIncident` validation rules against Mongoose schema constraints.
   - *How Code0 helped:* Traced `validateBody(createIncidentSchema)` through `incidentController.js` to `Incident.js`.
   - *Independent verification:* Tested invalid ObjectIds, missing `service` references (`404`), and invalid payload fields (`400`) via Supertest in `server/tests/api.test.js`.
   - *Outcome:* Caught and verified consistent error responses via `errorHandler.js`.

3. **Frontend-Backend Contract Verification (`CodeZero: Chat`)**
   - *Task:* Verified that `client/src/api/client.js` matches all Express endpoints and error response shapes (`{ success: false, error: { message, details } }`).
   - *How Code0 helped:* Mapped backend error shapes to the client error parser.
   - *Independent verification:* Ran `npm run build` in `client/` and exercised create/update/delete flows against the running backend.
   - *Outcome:* Validation errors from Zod render cleanly inside modal banners.

4. **Test Coverage & Edge Case Review (`CodeZero: Chat` / `Bug Hunter`)**
   - *Task:* Checked edge cases around deleting a `Service` that still has active `Incident` records.
   - *How Code0 helped:* Suggested guarding against orphaned incident references.
   - *Independent verification:* Added the `409 Conflict` guard + `?force=true` option in `deleteService` and verified both paths in `api.test.js` and `App.jsx`.
   - *Outcome:* Prevented accidental orphan incidents while preserving explicit cascade deletion.
