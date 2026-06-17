# 🛡️ PhishGuard — AI-Powered Phishing Email Detection

> **No Docker. No PostgreSQL. Just Python + Node.js.**

---

## ✅ Prerequisites

| Tool | Version | Download |
|---|---|---|
| Python | **3.11.x** | https://www.python.org/ftp/python/3.11.9/python-3.11.9-amd64.exe |
| Node.js | 20+ LTS | https://nodejs.org |

> ⚠️ **Must use Python 3.11** — Python 3.12+ breaks several ML packages on Windows.

---

## 🚀 Quick Start (Windows)

### Option A — Automatic Setup (recommended)
```powershell
# In VS Code terminal, from project root:
.\setup-windows.ps1
```

### Option B — Manual Setup

**Terminal 1 — Backend:**
```powershell
cd backend
py -3.11 -m venv venv
venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open **http://localhost:3000** 🎉

---

## 🗄️ Database

Uses **SQLite** — zero installation needed. A file `backend/phishguard.db` is created automatically on first run.

---

## 🤖 ML Model Training (Optional)

Without training, the app uses a smart **rule-based fallback** that still detects phishing accurately using URL patterns, keywords, and text analysis.

To train the full ML model:
1. Place a CSV at `ml/datasets/phishing_dataset.csv` (columns: `text`, `label`)
2. Run:
```powershell
cd ml
..\backend\venv\Scripts\activate
pip install -r requirements.txt
python src/training/train.py
```

---

## 📁 Project Structure

```
phishguard/
├── setup-windows.ps1      ← Run this first!
├── frontend/              ← React + TypeScript UI
│   ├── src/
│   │   ├── pages/         ← Dashboard, Analyze, History, Reports, Model, Settings
│   │   ├── components/    ← UI, charts, analysis components
│   │   ├── store/         ← Zustand state management
│   │   ├── utils/         ← API client, helpers
│   │   └── types/         ← TypeScript types
│   └── package.json
├── backend/               ← FastAPI + SQLite
│   ├── app/
│   │   ├── api/v1/        ← REST endpoints
│   │   ├── models/        ← SQLAlchemy ORM
│   │   ├── services/      ← ML predictor, feature extractor
│   │   └── schemas/       ← Pydantic models
│   ├── main.py
│   └── requirements.txt
└── ml/                    ← ML training pipeline
    ├── src/training/      ← train.py
    └── datasets/          ← Place your CSV here
```

---

## 🌐 URLs

| Service | URL |
|---|---|
| App | http://localhost:3000 |
| API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

---

## ❓ Troubleshooting

**`py -3.11` not found:**
Download and install Python 3.11.9 from the link above. ✅ Check "Add to PATH" during install.

**`venv\Scripts\activate` permission error:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Port already in use:**
```powershell
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```
