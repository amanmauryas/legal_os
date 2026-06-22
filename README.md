# LegalFlow AI — MVP Practice Portal

A premium, unified practice management portal with AI-powered draft generation for advocates. Built using FastAPI (Python), PostgreSQL (Docker), and Next.js 16 (TypeScript + Tailwind CSS v4).

---

## Prerequisites
Before starting, ensure you have the following installed on your system:
- **Docker** & **Docker Compose**
- **Python 3.11+**
- **Node.js 20+** & **npm**

---

## Project Structure
```text
legal_os/
├── backend/          # FastAPI Backend (Python)
├── frontend/         # Next.js Frontend (React/TypeScript)
├── docker-compose.yml# PostgreSQL Container Config
└── plan.md           # MVP Roadmap & Specs
```

---

## Step 1: Start the Database (Docker)
In the root directory of the project, run:
```bash
docker-compose up -d
```
This spins up a persistent PostgreSQL instance mapping to `127.0.0.1:5433` with username/password: `postgres`/`postgrespassword`.



---

## Step 2: Configure & Run the Backend
Open a terminal in the root directory and activate the python virtual environment:

### Windows (PowerShell)
```powershell
# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install requirements
pip install -r backend/requirements.txt

# Change directory to backend to run seed and server
cd backend

# Run DB seed script (prepopulates mock firms, clients, cases, and hearings)
python -m app.db.seed
```

### macOS / Linux
```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Install requirements
pip install -r backend/requirements.txt

# Change directory to backend to run seed and server
cd backend

# Run DB seed script
python -m app.db.seed
```


### Start the FastAPI Server
From the `backend` directory, with the virtual environment activated, run uvicorn via python to ensure virtual environment modules (like docx) are imported:
```bash
python -m uvicorn app.main:app --reload
```
The API server will run at: **`http://localhost:8000`**


---

## Step 3: Run the Frontend
Open a new terminal window in the root directory:
```bash
cd frontend
npm run dev
```
The client dashboard will run at: **`http://localhost:3000`**

---

## Seed Accounts (For Quick Login Demo)
Use these seeded accounts to log in directly via the login page:

| User Name | Role | Email | Password |
| :--- | :--- | :--- | :--- |
| **Harish Salve** | Firm Admin | `admin@apexlegal.com` | `adminpassword` |
| **Rohan Gupta** | Advocate | `advocate@apexlegal.com` | `advocatepassword` |

*(You can also use the one-click quick login prefills on the login page for instant sign in!)*

---

## Running Automated Tests
To run backend unit tests:
```bash
cd backend
# With virtual environment activated
python -m pytest tests/
```
All 6 tests are preconfigured to run on an in-memory SQLite instance so they won't alter your Postgres database.

---

## Production Deployment Guide

Follow these steps to deploy LegalFlow AI to GitHub, Render, and Vercel.

### Step 1: Push Code to GitHub
1. Create a new repository on your GitHub account.
2. Initialize git in the root folder (`L:/legal_os/`) and push:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit of LegalFlow AI MVP"
   git branch -M main
   git remote add origin https://github.com/yourusername/your-repo-name.git
   git push -u origin main
   ```
   *(Note: The database `.env` files are ignored automatically by `.gitignore` to prevent leaking secrets.)*

### Step 2: Deploy Backend & Database on Render
We use a **Render Blueprint (`render.yaml`)** to spin up both the database and the FastAPI server in one click:
1. Log in to your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** and select **Blueprint**.
3. Link your GitHub repository.
4. Render will read `render.yaml` and configure:
   - **`legalflow-db`**: A PostgreSQL database (free plan).
   - **`legalflow-api`**: A Python Web Service running FastAPI.
5. In the prompts, configure the following values:
   - `OPENAI_API_KEY`: Your OpenAI API key (or leave empty to run in compiler fallback mode).
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_BUCKET`: Supabase credentials for file storage (or leave empty to run in local disk fallback mode).
6. Click **Approve** to deploy. Once complete, copy the backend Web Service URL (e.g. `https://legalflow-api-xxxx.onrender.com`).

### Step 3: Deploy Frontend on Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New** and select **Project**.
3. Import your GitHub repository.
4. In the Project Configuration:
   - **Root Directory:** Set this to `frontend`.
   - **Framework Preset:** Select `Next.js`.
5. Expand **Environment Variables** and add:
   - **Key:** `NEXT_PUBLIC_API_URL`
   - **Value:** The Render Web Service URL you copied (e.g. `https://legalflow-api-xxxx.onrender.com`)
6. Click **Deploy**. Vercel will build and deploy the Next.js app.

