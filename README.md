# IncidentFlow — Cloud Incident & SLA Management Dashboard

IncidentFlow is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) SaaS application built for engineering and cloud operations teams to log service incidents, track investigation progress, enforce SLA deadlines, and monitor service health metrics.

---

## 1. Problem Statement

Engineering teams managing distributed cloud services often lose visibility when incidents are tracked across scattered chat threads or spreadsheets. IncidentFlow centralizes incident logging, severity triage, SLA tracking, and service-level health monitoring into one structured dashboard.

---

## 2. Features

- **Operations Dashboard**: Displays Total Incidents, Open, Investigating, Resolved, Overdue SLA count, Active Critical count, and overall Resolution Rate (%).
- **Full Incident CRUD**: Log new incidents, inspect full incident details (`/incidents/:id`), edit metadata, transition statuses (`Open` → `Investigating` → `Resolved`), and delete records.
- **Automatic SLA & Resolution Tracking**: Calculates live overdue/due countdowns and automatically stamps `resolvedAt` when an incident is resolved (and clears it if reopened).
- **Search, Filter & Sort**: Search by title, description, service, or assignee; filter by status, severity, and affected service; sort by SLA due date, severity, or creation date.
- **Service Health Breakdown**: Dedicated `/services` view summarizing incident load across `API Gateway`, `Database`, `Auth Service`, `Storage`, and `Frontend`.
- **Resilient UX**: Responsive sidebar navigation, loading indicators, empty-state guidance, client + server validation, and toast notifications.

---

## 3. Technologies Used

- **Frontend**: React 19, React Router DOM, Axios, HTML5, CSS3, Vite
- **Backend**: Node.js, Express.js, REST API, dotenv, cors
- **Database**: MongoDB, Mongoose
- **Testing**: Node.js built-in test runner (`node --test`)

---

## 4. Project Folder Structure

```text
incidentflow/
├── backend/
│   ├── config/
│   │   └── db.js                   # Mongoose MongoDB connection helper
│   ├── controllers/
│   │   └── incidentController.js   # CRUD logic, filtering, sorting, stats aggregation
│   ├── middleware/
│   │   ├── errorHandler.js         # Centralized AppError, 404, Mongoose & JSON error handling
│   │   └── validateObjectId.js     # MongoDB ObjectId route parameter guard
│   ├── models/
│   │   └── Incident.js             # Mongoose schema, enums, validation, and indexes
│   ├── routes/
│   │   └── incidentRoutes.js       # /api/incidents REST endpoints
│   ├── seeds/
│   │   └── seedIncidents.js        # Sample cloud incident seeder
│   ├── tests/
│   │   └── api.test.js             # End-to-end REST API + MongoDB integration tests
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express app & server bootstrap
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── incidentApi.js      # Axios client & error extractor
│   │   ├── components/
│   │   │   ├── EmptyState.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── IncidentCard.jsx
│   │   │   ├── IncidentModal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatsCards.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── IncidentDetailPage.jsx
│   │   │   ├── IncidentsPage.jsx
│   │   │   └── ServicesPage.jsx
│   │   ├── utils/
│   │   │   └── formatters.js       # Date, SLA, and badge helpers
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 5. Application Architecture

1. **Client Layer (`frontend/`)**: React SPA routed with `react-router-dom`. Communicates with `/api` via a centralized Axios instance in `src/api/incidentApi.js`. Vite proxies `/api` to `http://localhost:5000` during local development.
2. **API Layer (`backend/`)**: Express server exposes REST endpoints under `/api/incidents` and `/api/health`, validates `ObjectId` parameters and payloads, delegates business logic to `incidentController.js`, and routes all errors through `errorHandler.js`.
3. **Persistence Layer (`MongoDB`)**: Mongoose enforces schema constraints, enums (`service`, `severity`, `status`), string lengths, and indexes on `dueDate`, `status`, `severity`, `service`, and text search fields.

---

## 6. API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health check |
| `GET` | `/incidents` | Retrieve all incidents (supports `search`, `status`, `severity`, `service`, `sortBy`, `order`) + global `stats` |
| `GET` | `/incidents/:id` | Retrieve a single incident by MongoDB ID |
| `POST` | `/incidents` | Create a new incident (`201 Created`) |
| `PUT` | `/incidents/:id` | Update incident details or status (`200 OK`) |
| `DELETE` | `/incidents/:id` | Delete an incident (`200 OK`) |

### Sample `POST /api/incidents` Request
```json
{
  "title": "API Gateway 502 spike in ap-south-1",
  "description": "Elevated 502 responses observed after upstream TLS rotation.",
  "service": "API Gateway",
  "severity": "Critical",
  "status": "Open",
  "assignee": "Aarav Mehta",
  "dueDate": "2026-12-15T12:00:00.000Z"
}
```

### Standard Response Format
```json
{
  "success": true,
  "message": "Incident logged successfully",
  "data": { "...": "..." }
}
```

---

## 7. Installation & Setup

### Prerequisites
- Node.js v18+ (tested on Node v26.9.0)
- MongoDB Community Server (running locally on `127.0.0.1:27017` or a MongoDB Atlas URI)

### Environment Variables

**Backend (`backend/.env`)**:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/incidentflow
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Frontend (`frontend/.env`, optional)**:
```env
VITE_API_BASE_URL=/api
```

### Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Seed Sample Data (Optional)
```bash
cd backend
npm run seed
```

---

## 8. Running the Application

Start **MongoDB** if not already running as a service, then start both servers in separate terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 9. Testing

Run the automated backend integration suite (covers CRUD, search, filtering, sorting, status transitions, MongoDB persistence, and error handling):

```bash
cd backend
npm test
```

Build and verify the frontend production bundle:

```bash
cd frontend
npm run build
```

---

## 10. Known Limitations

- Single-workspace model without multi-tenant authentication/RBAC (focused on core incident & SLA workflows).
- Uses polling/refresh on user actions rather than WebSocket push updates.
