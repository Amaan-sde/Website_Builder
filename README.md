<div align="center">

<br />

```text
   ______          __     ___   ________                __
  / ____/___  ____/ /__  |__ \ / ____/ /___  __  ______/ /
 / /   / __ \/ __  / _ \ __/ // /   / / __ \/ / / / __  / 
/ /___/ /_/ / /_/ /  __// __// /___/ / /_/ / /_/ / /_/ /  
\____/\____/\__,_/\___//____/\____/_/\____/\__,_/\__,_/   
```

<h3>AI-Powered Multi-File Web Synthesis, Zero-Token Visual Studio & Cloud Deployment Platform</h3>

<p>
  <strong>Prompt-to-Production full-stack React &amp; HTML synthesis over Server-Sent Events (SSE), in-browser Monaco IDE, Zero-Token sandboxed Visual DOM Editor, passwordless GitHub OAuth 2.0 push, and load-balanced AWS EC2 Docker infrastructure.</strong>
</p>

<p>
  <a href="https://code2cloud.online"><strong>🌐 Live Production App</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="#-system-architecture"><strong>🏗️ Architecture</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="#-api--sse-reference"><strong>📡 API Reference</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="#-quick-start"><strong>⚡ Quick Start</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="./DEPLOYMENT.md"><strong>☁️ Deployment Guide</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0A0A14" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Three.js-Studio_3D-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Monaco-IDE-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white" alt="Monaco Editor" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Gemini_AI-SSE_Stream-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Docker-3x_Replicas-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Nginx-Layer--7_LB-009639?style=for-the-badge&logo=nginx&logoColor=white" alt="Nginx" />
  <img src="https://img.shields.io/badge/Prometheus-Metrics-E6522C?style=for-the-badge&logo=prometheus&logoColor=white" alt="Prometheus" />
  <img src="https://img.shields.io/badge/Grafana-Dashboards-F46800?style=for-the-badge&logo=grafana&logoColor=white" alt="Grafana" />
</p>

</div>

---

## 🎯 Why Code2Cloud?

Modern AI website builders frequently force developers into expensive prompt-churn loops—re-running an entire LLM synthesis pass just to adjust spacing, colors, or copy—while booting gigabyte-scale WebContainers inside browser tabs or hiding exported source code behind paywalls.

**Code2Cloud** rethinks the workflow around a **hybrid AI + Zero-Token Visual Studio** architecture backed by a lightweight, horizontally scaled Node.js cluster:

| Capability | Typical Prompt-Only AI Builders | **Code2Cloud** |
| :--- | :--- | :--- |
| **Cosmetic & Layout Edits** | Re-prompts the LLM on every tweak, burning tokens and risking state regressions | **Zero-Token Visual DOM Inspector** edits live styles directly via `postMessage` & patches JSX/Tailwind buffers |
| **Streaming Synthesis** | Buffered monolith responses or heavy WebSocket brokers | **Unbuffered Server-Sent Events (SSE)** via Gemini API + **deterministic fallback generators** |
| **Code Editing & Safety** | Read-only previews or single-file blobs | **Multi-file Monaco Editor IDE**, transactional Undo/Redo, diff save review modal & crash recovery |
| **GitHub Integration** | Manual downloads or insecure Personal Access Token (PAT) pasting | **Passwordless GitHub OAuth 2.0** one-click repo creation & commits via Git Data REST API |
| **Production Hosting** | Locked inside proprietary previews | **Instant live URLs (`/site/:id`)**, version snapshots/rollback, ZIP export & AWS EC2 cluster |

---

## ✨ Core Capabilities

### 1. 🎬 Interactive 3D Developer Studio Landing (`Three.js`)
- Full-screen procedural 3D creation room rendered with **Three.js** (`StudioHeroCanvas.jsx`, `DeveloperRoomEnvironment.js`, `MacBookProModel.js`, `CharacterStudioScene.js`).
- Performance-tuned rendering pipeline featuring consolidated 5-light studio illumination, throttled dynamic MacBook canvas screen textures (`LaptopScreenTexture.js`), and multi-wall artwork management (`wallpaperManager.js`).
- Cinematic multi-scene scroll storytelling (`SceneIdeaToWebsite`, `SceneVisualEditor`, `SceneTemplateGallery`, `SceneDeployment`) powered by `motion` and GSAP.

### 2. ⚡ Real-Time AI Synthesis & Conversational Iteration
- Streams multi-file **React 19** (`App.jsx`, `main.jsx`, `index.css`, `package.json`, `vite.config.js`) and vanilla **HTML/CSS/JS** applications from **Google Gemini** (`gemini.service.js`) over unbuffered **Server-Sent Events (`text/event-stream`)**.
- Built-in resilience via **domain-aware deterministic generators** (`syntheticGenerator.js`, `reactDomainGenerators.js`) so project creation remains reliable even if upstream AI requests time out or hit rate limits.
- Persistent per-project AI chat history (`conversation.model.js`) supporting contextual follow-up code edits (`POST /api/generate/chat`).

### 3. 🎨 In-Browser Monaco IDE + Zero-Token Visual DOM Studio
- **Multi-File Monaco Editor (`@monaco-editor/react`)**: Edit project files directly in the browser with syntax highlighting, transactional Undo/Redo history, `InsertPanel`, `HistoryPanel`, and pre-save diff verification (`SaveReviewModal`).
- **Sandboxed Live Preview**: Compiles JSX/TSX on the fly inside an isolated sandboxed iframe paired with a Lucide icon proxy, Babel runtime compilation, and an in-iframe `ErrorBoundary` overlay that catches runtime exceptions gracefully instead of blanking the screen.
- **Bi-Directional Visual Synchronizer**: Select, restyle, or adjust elements inside the live preview; edits flow across a `postMessage` bridge and patch Tailwind CSS / JSX attributes in source buffers with **zero LLM token usage**.

### 4. 🔐 Passwordless GitHub OAuth 2.0 Bi-Directional Sync
- **Zero-PAT Workflow**: Authenticate once via standard **GitHub OAuth 2.0** popup (`/api/github/oauth/connect` → `/api/github/oauth/callback`); access tokens are stored securely server-side (`User.githubAccessToken`) and never exposed to `localStorage`.
- **Direct Git Data REST API Pipeline**: Automatically creates missing repositories, auto-initializes completely empty repos via the Contents API to prevent `409 Git Repository is empty` conflicts, uploads file blobs, constructs Git trees & commits, and updates branch refs cleanly.
- **Repository Import**: Clone any public or authorized GitHub repository tree directly into the workspace (`POST /api/projects/:id/github/import`) after automatically snapshotting the existing project state.

### 5. 🚀 1-Click Cloud Publishing, Versioning & Export
- **Instant Subdomain / Edge Serving**: Bundle multi-file React or HTML builds and publish immediately to live URLs (`/site/:id`, `deploy.controller.js`) with unpublish toggle support.
- **Version Snapshots & Rollback**: Automatic and manual version snapshots (`projectVersion.model.js`) allow single-click restoration of prior working states.
- **One-Click Source Export**: Download complete, Vite-ready project archives directly from the browser via **JSZip**.

### 6. 💳 Auth, Security Hardening & Razorpay Billing
- **Dual Authentication**: Seamless Google sign-in via **Firebase Auth** (`/api/auth/google`) and instant sandbox demo onboarding (`/api/auth/demo`) backed by signed **HTTP-only JWT cookies** (`isAuth.js`).
- **Defense-in-Depth**: Configured with `helmet`, strict origin-validated `cors`, `express.json` payload caps, proxy-aware rate limiting (`authLimiter`: 20 req/15m, `generateLimiter`: 10 req/m, `apiLimiter`: 500 req/15m), and `bcrypt`.
- **Razorpay Subscription Engine**: 3-tier monthly/annual plans (`Starter Developer`, `Professional Studio`, `Agency & Enterprise`) with server-side paise order creation and **HMAC-SHA256** cryptographic signature verification (`billing.controller.js`).

---

## 🏗️ System Architecture

### Production AWS EC2 & Container Cluster Topology

```mermaid
flowchart LR
    User["User Browser / SPA Client"] -->|"HTTPS 443 (SSL/TLS)"| FE["code2cloud-frontend<br/>Nginx Alpine (SPA + /api Proxy)"]

    FE -->|"/api/* & /site/*<br/>proxy_buffering off"| LB["code2cloud-backend-lb<br/>Nginx Layer-7 LB (least_conn :3000)"]

    subgraph Cluster["Backend Docker Cluster (backend-net)"]
        LB --> B1["code2cloud-backend-1<br/>Express 5 + Node.js"]
        LB --> B2["code2cloud-backend-2<br/>Express 5 + Node.js"]
        LB --> B3["code2cloud-backend-3<br/>Express 5 + Node.js"]

        Prom["Prometheus :9090<br/>5s /metrics Scrape"] -.->|"GET /metrics"| B1
        Prom -.->|"GET /metrics"| B2
        Prom -.->|"GET /metrics"| B3
        Graf["Grafana :3001 (/grafana/)"] -->|"PromQL"| Prom
    end

    Cluster --> DB[("MongoDB Atlas<br/>Projects, Files, Versions, Users")]
    Cluster --> Gemini["Google Gemini API<br/>AI Synthesis"]
    Cluster --> GH["GitHub OAuth & Git Data API<br/>Zero-PAT Repo Sync"]
    Cluster --> RZP["Razorpay API<br/>Order & HMAC-SHA256 Billing"]
```

### SSE Streaming & Zero-Token Visual Editing Lifecycle

```mermaid
sequenceDiagram
    actor Dev as Developer
    participant UI as Workspace (Monaco + Visual Studio)
    participant Iframe as Sandboxed Preview Iframe
    participant API as Express Cluster (via Nginx LB)
    participant AI as Gemini Service + Synthetic Fallback
    participant DB as MongoDB Atlas

    Dev->>UI: Enter prompt & click Generate
    UI->>API: POST /api/generate/website (Accept: text/event-stream)
    API->>DB: Verify auth & monthly credit quota
    API-->>UI: SSE event: status (step 1 & 2)
    API->>AI: Synthesize React/HTML multi-file project
    AI-->>API: Generated files (or deterministic fallback)
    API->>DB: Persist Project, ProjectFiles & Version Snapshot
    API-->>UI: SSE event: files + complete
    UI->>Iframe: Compile & render live React/HTML bundle

    Note over Dev,Iframe: Zero-Token Visual Edits (No AI API Call)
    Dev->>Iframe: Inspect element & adjust styles/layout
    Iframe->>UI: window.postMessage style delta
    UI->>UI: Patch JSX/Tailwind buffer in Monaco IDE
    Dev->>UI: Review diff in SaveReviewModal & save to DB
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Core** | React 19, Vite 8, React Router 7, Tailwind CSS 4 (`@tailwindcss/vite`), Axios |
| **3D & Motion** | Three.js, GSAP, Motion (`motion/react`), Canvas Confetti, Lucide React |
| **In-Browser Studio** | `@monaco-editor/react`, Sandboxed `iframe` + Runtime Babel Transpiler, JSZip, `react-hot-toast` |
| **Backend & Runtime** | Node.js, Express 5, Mongoose 9, Cookie Parser, Helmet, Express Rate Limit, Express Validator |
| **AI Engine** | `@google/generative-ai` + custom domain-specific deterministic React/HTML generators |
| **Auth & Payments** | Firebase Auth, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, GitHub OAuth 2.0, Razorpay SDK |
| **DevOps & Observability** | Docker, Multi-Container Compose, Nginx Layer-7 Load Balancing, Let's Encrypt SSL, Prometheus (`prom-client`), Grafana |

---

## 📁 Project Structure

```text
Website_Builder/
├── client/                                 # React 19 + Vite 8 Frontend Studio
│   ├── src/
│   │   ├── components/
│   │   │   ├── home/                       # 3D Three.js hero room, MacBook/character scenes, Pricing & Feature grid
│   │   │   ├── workspace/                  # HistoryPanel, InsertPanel & SaveReviewModal
│   │   │   ├── CreateProjectModal.jsx      # New project + template/prompt launcher
│   │   │   ├── LoginModal.jsx              # Firebase Google & Demo quick sign-in modal
│   │   │   └── Navbar.jsx
│   │   ├── contexts/AuthContext.jsx        # Session state & user hydration
│   │   ├── lib/api.js                      # Preconfigured Axios client with credentials
│   │   ├── pages/
│   │   │   ├── Home.jsx                    # Cinematic 3D product landing
│   │   │   ├── Dashboard.jsx               # User project portfolio & management
│   │   │   ├── Templates.jsx               # Curated starter gallery
│   │   │   ├── Workspace.jsx               # Monaco IDE + SSE Studio + Zero-Token Visual Editor + GitHub OAuth UI
│   │   │   └── Settings.jsx                # Usage telemetry & Razorpay subscription management
│   │   └── utils/razorpay.js               # Client checkout & signature verification bridge
│   └── package.json
├── server/                                 # Node.js + Express 5 Backend API
│   ├── config/
│   │   ├── database.js                     # MongoDB Atlas Mongoose connection
│   │   └── metrics.js                      # Prometheus Registry & custom business metrics
│   ├── controllers/
│   │   ├── auth.controller.js              # Firebase Google & demo auth + HTTP-only JWT cookies
│   │   ├── billing.controller.js           # Plans, usage limits, Razorpay orders & HMAC verification
│   │   ├── deploy.controller.js            # Static/React HTML bundling & public /site/:id serving
│   │   ├── generate.controller.js          # SSE website generation & chat edit endpoints
│   │   ├── github.controller.js            # Zero-PAT GitHub OAuth 2.0 connect, callback, status, disconnect
│   │   ├── project.controller.js           # CRUD, files, snapshots, Git Data API push & repo import
│   │   ├── template.controller.js          # Template listing & hydration
│   │   └── user.controller.js
│   ├── middleware/isAuth.js                # Cookie + Bearer JWT authentication guard
│   ├── models/                             # User, Project, ProjectFile, ProjectVersion, Conversation, Template
│   ├── routes/                             # Modular Express routers (/api/auth, projects, generate, github, etc.)
│   ├── services/
│   │   ├── gemini.service.js               # Gemini AI prompt synthesis & incremental editing
│   │   ├── reactDomainGenerators.js        # Domain-specific React app templates
│   │   └── syntheticGenerator.js           # Deterministic fallback & edit synthesis engine
│   ├── scripts/seedTemplates.js            # Starter template database seeder
│   ├── Dockerfile
│   └── index.js
├── deploy/                                 # Production Reverse Proxy & Monitoring Configs
│   ├── nginx/
│   │   ├── backend-lb.conf                 # 3-replica least_conn LB + SSE proxy_buffering off + /grafana & /prometheus
│   │   └── nginx-lb.conf                   # Full-stack proxy configuration
│   ├── prometheus/prometheus.yml           # 5s scrape job targeting backend-1..3:3000/metrics
│   └── grafana/                            # Auto-provisioned datasources & genweb-metrics.json dashboard
├── docker-compose.yml                      # Quick single-node full-stack setup
├── docker-compose.dev.yml                  # Hot-reload development stack
├── docker-compose.prod.yml                 # Production multi-service stack
├── docker-compose.backend-cluster.yml      # 3-Replica Backend + Nginx LB + Prometheus + Grafana stack
├── DEPLOYMENT.md
└── DOCKER.md
```

---

## 📡 API & SSE Reference

<details>
<summary><strong>Click to expand all Backend API Routes &amp; Public Endpoints</strong></summary>

### Authentication &amp; Users (`/api/auth`, `/api/user`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/google` | Public | Verify Firebase ID token, issue HTTP-only JWT cookie |
| `POST` | `/api/auth/demo` | Public | Create/access sandbox demo session (`authLimiter` protected) |
| `GET` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/user/me` | JWT | Fetch authenticated profile, plan, credits &amp; usage |

### AI Synthesis &amp; Conversations (`/api/generate`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/generate/website` | JWT | **SSE Stream**: Generate full React or HTML multi-file project from prompt |
| `POST` | `/api/generate/chat` | JWT | **SSE Stream**: Conversational iterative code edit over existing project files |
| `GET` | `/api/generate/conversation/:projectId` | JWT | Retrieve project AI chat history |

### Projects, Files, Snapshots &amp; Live Deployment (`/api/projects`, `/site`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` | `/api/projects` | JWT | List user projects or create a new workspace |
| `GET` / `PUT` / `DELETE` | `/api/projects/:id` | JWT | Inspect, update, or remove a project |
| `GET` / `PUT` / `DELETE` | `/api/projects/:id/files` | JWT | Manage virtual file trees (`list`, `content`, `save`, `delete`) |
| `GET` | `/api/projects/:id/versions` | JWT | List historical project snapshots |
| `POST` | `/api/projects/:id/versions/:versionId/restore` | JWT | Roll back workspace files to a saved snapshot |
| `POST` | `/api/projects/:id/deploy` | JWT | Bundle &amp; publish project live to `/site/:id` |
| `POST` | `/api/projects/:id/unpublish` | JWT | Take down published site |
| `GET` | `/site/:id` | Public | Serve live bundled production site (`deploy.controller.js`) |

### Zero-PAT GitHub OAuth &amp; Bi-Directional Sync (`/api/github`, `/api/projects`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/github/oauth/connect` | State | Redirect popup to GitHub OAuth authorize screen (`repo user:email`) |
| `GET` | `/api/github/oauth/callback` | Code/State | Exchange OAuth code for server-side token, store in MongoDB, notify parent window |
| `GET` | `/api/github/status` | JWT | Check GitHub connection status &amp; `@username` |
| `DELETE` | `/api/github/disconnect` | JWT | Revoke stored OAuth token cleanly |
| `POST` | `/api/projects/:id/github/push` | JWT | Create/init repo if missing &amp; push multi-file tree via Git Data REST API |
| `POST` | `/api/projects/:id/github/import` | JWT | Snapshot workspace &amp; clone repository tree into Code2Cloud |

### Templates, Billing &amp; Observability (`/api/templates`, `/api/billing`, `/metrics`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/templates` &amp; `/:id` | Public | Browse and instantiate starter website templates |
| `GET` | `/api/billing/plans` | Public | Return pricing tiers (`free`, `pro`, `enterprise`) |
| `GET` | `/api/billing/usage` | JWT | Fetch remaining credits, project quota &amp; billing cycle |
| `POST` | `/api/billing/create-order` | JWT | Create Razorpay order in paise |
| `POST` | `/api/billing/verify` | JWT | Cryptographically verify HMAC-SHA256 payment signature &amp; upgrade plan |
| `GET` | `/metrics` | Internal | Prometheus telemetry scrape endpoint |

</details>

---

## 📊 Observability & Telemetry

Code2Cloud instruments every Express backend replica with `prom-client` (`server/config/metrics.js`), exposing `/metrics` scraped every **5 seconds** by Prometheus and visualized in Grafana (`/grafana/`):

- **`http_requests_total`** &amp; **`http_request_duration_seconds`** — Route-normalized (`ObjectId` → `:id`, `UUID` → `:uuid`) throughput and latency histograms across `backend-1..3`.
- **`genweb_ai_generations_total`** — Counter tracking AI generation outcomes and framework modes.
- **`genweb_deployments_total`** — Counter monitoring 1-click site deployments.
- **`genweb_github_sync_total`** — Counter segmented by `action` (`push` / `import`) and `status`.
- **`genweb_*` Runtime Telemetry** — Node.js heap utilization, event loop lag, garbage collection, and CPU metrics.

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** `v20+` and **npm**
- **MongoDB** (Atlas cluster or local MongoDB instance)
- **Google Gemini API Key** (`GEMINI_API_KEY`)
- *(Optional)* **GitHub OAuth App** (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`), **Firebase Project**, and **Razorpay Test/Live Keys**
- *(Optional)* **Docker &amp; Docker Compose** for multi-container cluster deployment

### 1. Clone &amp; Configure Environment

```bash
git clone https://github.com/Amaan-sde/Website_Builder.git
cd Website_Builder

# For Docker Compose (root .env) and local Express server (server/.env)
cp .env.example .env
cp .env.example server/.env
```

Configure `server/.env` and `client/.env` using the keys below (never commit real secrets):

<details>
<summary><strong>Environment Variables Reference</strong></summary>

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `PORT` | Server | Express HTTP port (default `3000`) |
| `NODE_ENV` | Server | `development` or `production` |
| `DATABASE_URL` | Server | MongoDB connection string |
| `JWT_SECRET` | Server | Cryptographic secret for signing HTTP-only JWT cookies |
| `GEMINI_API_KEY` | Server | Google Gemini API key for AI website synthesis |
| `GEMINI_MODEL` | Server | Gemini model identifier (e.g. `gemini-2.5-flash`) |
| `FIREBASE_PROJECT_ID` / `FIREBASE_WEB_API_KEY` | Server | Firebase verification credentials |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Server | GitHub OAuth App credentials (`<APP_URL>/api/github/oauth/callback`) |
| `APP_URL` | Server | Public base URL used for OAuth callbacks (e.g. `https://code2cloud.online`) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Server | Razorpay gateway credentials for subscription upgrades |
| `ALLOWED_ORIGINS` | Server | Comma-separated CORS allowlist |
| `VITE_SERVER_URL` | Client | Backend API base URL |
| `VITE_FIREBASE_API_KEY` | Client | Firebase client web SDK key |

</details>

### 2. Run Locally (Development)

```bash
# Terminal 1 — Start Express API Server
cd server
npm install
npm run dev

# Terminal 2 — Seed starter templates (first run only)
cd server
node scripts/seedTemplates.js

# Terminal 3 — Start React + Vite Studio
cd client
npm install
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 3. Run via Docker (Single Stack or 3-Replica Production Cluster)

```bash
# Quick single-node full-stack container setup
docker compose up --build -d

# Full Backend HA Cluster (Nginx least_conn LB + 3 Express replicas + Prometheus + Grafana)
docker compose -f docker-compose.backend-cluster.yml up --build -d
```

For SSL termination, EC2 topology, and CI/CD container rollouts, refer to **[DEPLOYMENT.md](./DEPLOYMENT.md)** and **[DOCKER.md](./DOCKER.md)**.

---

## 👥 Collaborators

- **[Amaan Khan](https://github.com/Amaan-sde)** — Project Lead & Full-Stack / Cloud Architecture
- **[Lakshita Pandey](https://github.com/lakshita321)** — Collaborator
- **[Anushka Joshi](https://github.com/joshianushka)** — Collaborator
- **[Bhumika Padiyar](https://github.com/bhumikapadiyar)** — Collaborator
- **[Harshit](https://github.com/Harshit212408)** — Collaborator

---

<div align="center">

Built by **[Amaan Khan](https://github.com/Amaan-sde)** &bull; Live at **[code2cloud.online](https://code2cloud.online)**

</div>
