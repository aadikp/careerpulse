# CareerPulse AI — Smart Application Tracker & AI Interview Practice

CareerPulse AI is a developer-grade SaaS application that transforms job hunting by analyzing resume skill alignment against target job descriptions using deterministic vector similarity search, providing actionable skill gap recommendations, and orchestrating real-time streaming mock interview practice sessions.

Built with a high-contrast developer tool UI inspired by Vercel and Linear, featuring dark/light mode support, monospace metrics, and recruiter one-click demo access.

---

## ✨ Key Features

- **📄 Resume Vectorization**: Upload PDF resumes to automatically extract text and generate 768-dimensional embedding vectors stored in MongoDB Atlas.
- **🎯 Skill Alignment & Gap Analysis**: Calculates deterministic match scores and identifies matched vs missing skills and strategic suggestions for any job description.
- **🎤 Streaming AI Mock Interviews**: Real-time Socket.io-driven mock interviews with streaming AI question generation and feedback evaluations.
- **📋 Kanban Pipeline Management**: Drag-and-drop pipeline tracker across *Applied*, *Interviewing*, *Offered*, and *Rejected* stages with responsive 4-column layout.
- **⚡ One-Click Recruiter Demo Account**: Instant login bypass (`demo@careerpulse.ai`) pre-populated with realistic resume chunks, application pipelines, and interview transcripts via backend seeder.
- **🌙 Enterprise Dark/Light Mode**: Full theme customization using Tailwind CSS v4 and persistent user preferences.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, React Router v7, Tailwind CSS v4, Lucide Icons, Recharts, Vite.
- **Backend**: Node.js, Express, Socket.io, Mongoose (MongoDB Atlas), Multer, pdf-parse.
- **AI & ML**: Groq SDK (`llama-3.3-70b-versatile`) with automatic fallback to Google Gemini 1.5 Flash (`@google/generative-ai`), Cosine Vector Similarity engine.
- **DevOps**: Docker, Docker Compose, GitHub Actions CI Pipeline, Vercel / Render.

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js v20+
- MongoDB Atlas connection string (`MONGO_URI`)
- Groq API Key (`GROQ_API_KEY`) and/or Gemini API Key (`GEMINI_API_KEY`)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/careerpulse-ai.git
cd careerpulse-ai

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### 2. Configure Environment Variables
Create a `server/.env` file:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/careerpulse
JWT_SECRET=your_super_secret_jwt_key_here
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

### 3. Seed Demo Environment
Run the standalone database seeder to populate the MongoDB cluster with pre-configured demo user data:
```bash
cd server
node scripts/seedDemo.js
```

### 4. Start Development Servers
```bash
# Terminal 1 (Backend Server)
cd server
npm run dev

# Terminal 2 (Frontend Client)
cd client
npm run dev
```

Open `http://localhost:5173` in your browser and click **"Try Demo Account (One-Click)"** to explore!

---

## 🐳 Docker Deployment

To build and run the backend using Docker:
```bash
cd server
docker build -t careerpulse-server .
docker run -p 5000:5000 --env-file .env careerpulse-server
```

---

## ⚙️ Continuous Integration (CI)

A GitHub Actions CI workflow (`.github/workflows/ci.yml`) runs on every `push` or `pull_request` to `main`:
- **`build-client`**: Installs dependencies and verifies React + Vite production build compilation.
- **`build-server`**: Installs dependencies and validates Node.js backend syntax.

---

## 📄 License

MIT License © 2026 CareerPulse AI
