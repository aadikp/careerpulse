# CareerPulse AI — Smart Job Tracker & AI Interview Practice

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node.js-v20.x-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/react-v19.0-61DAFB.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/tailwind-v4.0-06B6D4.svg)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED.svg)](https://www.docker.com/)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF.svg)](.github/workflows/ci.yml)

CareerPulse AI is an enterprise-grade job application tracking and AI mock interview platform. It pairs deterministic vector similarity analysis with real-time streaming LLM feedback to evaluate candidate resume alignment against target job descriptions.

Designed with a high-contrast developer tool UI (inspired by Vercel and Linear), monospace metric widgets, and a zero-friction **One-Click Recruiter Demo Mode**.

---

## 🏗️ Architecture & Data Flow

```
                                  ┌────────────────────────┐
                                  │   PDF Resume Upload    │
                                  └───────────┬────────────┘
                                              │
                                              ▼
                                   [ Custom PDF Parser ]
                                  (Kerning & Coordinate Gap)
                                              │
                                              ▼
                                 [ Overlapping Chunking ]
                               (MAX_CHARS=800, OVERLAP=100)
                                              │
                                              ▼
                                  [ Gemini Vector Engine ]
                                  (768-dim Float Vectors)
                                              │
                                              ▼
                                    ┌──────────────────┐
                                    │  MongoDB Atlas   │
                                    └─────────┬────────┘
                                              │
 ┌──────────────────────┐                     │
 │   Job Description    │                     ▼
 └──────────┬───────────┘          [ Vector Match Engine ]
            │                     (In-Process Cosine Math)
            ▼                                 │
 [ Target Vector Embed ]                      ▼
            │                   ┌──────────────────────────┐
            └──────────────────►│ Deterministic Match Score│
                                │    & Skill Gap Analysis  │
                                └─────────────┬────────────┘
                                              │
                                              ▼
                                 [ Real-Time Interview Engine ]
                                (Socket.io + Groq Llama 3.3 70B)
```

---

## ✨ Core Capabilities

- **📄 Semantic Resume Vectorization**: Converts PDF resumes into 768-dimensional float embedding vectors using Gemini embeddings, preserving paragraph context across 800-character chunks with 100-character overlap bounds.
- **🎯 Deterministic Skill Match Scoring**: Calculates cosine similarity against target job descriptions and maps top-chunk averages directly to a 0–100 match percentage alongside structured missing skill gaps and recommendations.
- **🎤 Streamed AI Mock Interviews**: Low-latency Socket.io websocket sessions that stream interview questions and multi-part evaluation feedback character-by-character using Groq's Llama 3.3 70B model with Gemini fallback.
- **📋 Responsive Kanban Pipeline**: Drag-and-drop job application tracker across *Applied*, *Interviewing*, *Offered*, and *Rejected* stages with responsive column auto-fit.
- **⚡ One-Click Recruiter Demo**: Standalone database seeder (`node scripts/seedDemo.js`) and one-click login bypass (`demo@careerpulse.ai`) pre-populated with realistic resume vector chunks, active applications, and completed interview transcripts.
- **🌙 Developer Tool Theme**: High-contrast Zinc monochrome design system with JetBrains Mono numbers, sharp `rounded-md` geometry, and instant dark/light mode toggling.

---

## 🛠️ Tech Stack & Dependencies

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router v7, Tailwind CSS v4, Lucide Icons, Recharts, Vite |
| **Backend** | Node.js, Express, Socket.io, Mongoose (MongoDB Atlas), Multer, pdf-parse |
| **AI / Vector Search** | Gemini Embeddings (`text-embedding-004`), Groq SDK (`llama-3.3-70b-versatile`), In-Process Cosine Similarity |
| **DevOps & CI/CD** | Docker (`node:20-alpine`), GitHub Actions CI (`ubuntu-latest`), Vercel, Render |

---

## 🔌 API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/signup` — Create user account & return JWT
- `POST /api/auth/login` — Authenticate credentials & return JWT
- `GET  /api/auth/me` — Re-validate stored Bearer token

### Resume (`/api/resume`)
- `POST /api/resume` — Upload PDF, extract text, and index vector embeddings (Multipart)
- `GET  /api/resume` — Fetch active resume metadata & chunk metrics

### Applications (`/api/applications`)
- `POST /api/applications` — Create position entry & generate AI gap analysis
- `GET  /api/applications` — List all user job applications
- `GET  /api/applications/stats` — Fetch dashboard metric totals & score trend history
- `GET  /api/applications/:id` — Fetch single application details & skill matrix
- `PATCH /api/applications/:id` — Update application stage, notes, or deadline
- `DELETE /api/applications/:id` — Delete application entry & cascade delete interview transcripts

### Mock Interview (`/api/interview` & WebSockets)
- `POST /api/interview/:applicationId/start` — Initialize or resume interview session
- `WS   /interview` — Socket.io namespace for streaming questions (`start-interview`, `submit-answer`, `end-interview`)

---

## 🚀 Local Development Setup

### 1. Prerequisites
- **Node.js**: `v20.x` or higher
- **MongoDB**: Atlas cluster connection string (`MONGO_URI`)
- **API Keys**: Groq API Key and/or Google Gemini API Key

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/aadikp/careerpulse.git
cd careerpulse

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Variables
Create a `.env` file in the `server/` folder:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/careerpulse
JWT_SECRET=your_jwt_secret_key_here
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

### 4. Seed Recruiter Demo Account
Run the database seeder script to populate MongoDB with demo user credentials (`demo@careerpulse.ai` / `DemoAccount123!`), 5 resume chunks, 5 target applications, and a completed interview transcript:
```bash
cd server
node scripts/seedDemo.js
```

### 5. Launch Development Servers
```bash
# Terminal 1: Backend Server (Port 5000)
cd server
npm run dev

# Terminal 2: Frontend Client (Port 5173)
cd client
npm run dev
```

Open `http://localhost:5173` in your browser and click **"Try Demo Account (One-Click)"** to explore immediately.

---

## 🐳 Docker Deployment

The Express backend includes a multi-stage `Dockerfile` built on `node:20-alpine` with layer caching for production dependencies:

```bash
cd server

# Build Docker container image
docker build -t careerpulse-server .

# Run containerized backend
docker run -p 5000:5000 --env-file .env careerpulse-server
```

---

## ⚙️ Continuous Integration (CI)

Every push or pull request to `main` triggers the GitHub Actions workflow (`.github/workflows/ci.yml`):
- **`build-client`**: Validates React 19 + Vite production compilation on `ubuntu-latest`.
- **`build-server`**: Validates Node.js ES module syntax and dependency integrity.

---

