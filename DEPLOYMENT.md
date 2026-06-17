# PhishGuard — Deployment Guide

## Table of Contents
1. [Local Development](#local-development)
2. [Docker Compose (Recommended)](#docker-compose)
3. [Production on Ubuntu VPS](#production-ubuntu-vps)
4. [Environment Variables Reference](#environment-variables)
5. [ML Model Training](#ml-model-training)
6. [Troubleshooting](#troubleshooting)

---

## 1. Local Development

### Quick Start (one command)
```bash
bash start-dev.sh
```

### Manual Start
```bash
# Terminal 1 — Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm install && npm run dev
```

URLs:
- App: http://localhost:3000
- API: http://localhost:8000
- Docs: http://localhost:8000/docs

---

## 2. Docker Compose

### Prerequisites
- Docker Engine 24+
- Docker Compose v2+

### Start
```bash
docker-compose up --build
```

### With ML model
```bash
# Train first (needs dataset in ml/datasets/)
cd ml && pip install -r requirements.txt
python src/training/train.py
cd ..

# Then start — model is volume-mounted read-only
docker-compose up --build
```

### Stop / Reset
```bash
docker-compose down          # stop containers
docker-compose down -v       # stop + delete DB volume
docker-compose logs backend  # view API logs
docker-compose logs frontend # view nginx logs
```

---

## 3. Production on Ubuntu VPS

### 3.1 — Server Setup
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx postgresql postgresql-contrib python3.11 python3.11-venv nodejs npm certbot python3-certbot-nginx
```

### 3.2 — PostgreSQL
```bash
sudo -u postgres psql
CREATE USER phishguard WITH PASSWORD 'CHANGE_ME_STRONG_PASSWORD';
CREATE DATABASE phishguard_db OWNER phishguard;
\q
```

### 3.3 — Backend (systemd service)
```bash
cd /opt
sudo git clone https://github.com/yourname/phishguard.git
sudo chown -R $USER:$USER phishguard

cd /opt/phishguard/backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -c "import nltk; nltk.download('stopwords'); nltk.download('punkt')"

# Create .env
cat > .env << 'EOF'
DATABASE_URL=postgresql://phishguard:CHANGE_ME_STRONG_PASSWORD@localhost:5432/phishguard_db
SECRET_KEY=GENERATE_WITH_openssl_rand_hex_32
DEBUG=false
ALLOWED_ORIGINS=https://yourdomain.com
EOF
```

Create systemd unit:
```bash
sudo tee /etc/systemd/system/phishguard.service << 'EOF'
[Unit]
Description=PhishGuard API
After=network.target postgresql.service

[Service]
Type=exec
User=www-data
WorkingDirectory=/opt/phishguard/backend
ExecStart=/opt/phishguard/backend/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --workers 2
Restart=on-failure
RestartSec=5
EnvironmentFile=/opt/phishguard/backend/.env

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now phishguard
sudo systemctl status phishguard
```

### 3.4 — Frontend Build
```bash
cd /opt/phishguard/frontend
npm ci
VITE_API_URL=https://yourdomain.com npm run build
sudo cp -r dist/* /var/www/html/phishguard/
```

### 3.5 — Nginx
```bash
sudo tee /etc/nginx/sites-available/phishguard << 'EOF'
server {
    listen 80;
    server_name yourdomain.com;

    root /var/www/html/phishguard;
    index index.html;

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 60s;
    }

    # Health check passthrough
    location /health {
        proxy_pass http://127.0.0.1:8000;
    }

    # Cache static assets
    location ~* \.(js|css|png|svg|ico|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
}
EOF

sudo ln -s /etc/nginx/sites-available/phishguard /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 3.6 — SSL (Let's Encrypt)
```bash
sudo certbot --nginx -d yourdomain.com
```

---

## 4. Environment Variables

### Backend `.env`
| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `SECRET_KEY` | *(required)* | App secret — use `openssl rand -hex 32` |
| `DEBUG` | `false` | Enable debug logs |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | CORS allowed origins (comma-separated) |
| `MODEL_PATH` | `../ml/models/phishing_model.joblib` | Path to trained ML model |
| `VECTORIZER_PATH` | `../ml/models/tfidf_vectorizer.joblib` | Path to TF-IDF vectorizer |

### Frontend `.env`
| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL |

---

## 5. ML Model Training

### Step 1 — Prepare dataset
Place your CSV at `ml/datasets/phishing_dataset.csv` with columns:
- `text` — raw email content
- `label` — `phishing` or `legitimate`

See `ml/datasets/README.md` for recommended public datasets.

### Step 2 — Train
```bash
cd ml
pip install -r requirements.txt
python src/training/train.py
```

Expected output:
```
✅ Model saved to  ml/models/phishing_model.joblib
✅ Metrics saved to ml/models/metrics.json
📊 Accuracy : 0.9740
📊 F1 Score : 0.9722
📊 ROC-AUC  : 0.9891
```

### Step 3 — Verify
```bash
python src/evaluation/evaluate.py
```

### Step 4 — Restart backend
```bash
# Development
# (restart uvicorn — it will auto-load the new model)

# Production
sudo systemctl restart phishguard
```

---

## 6. Troubleshooting

### Backend won't start
```bash
# Check logs
journalctl -u phishguard -n 50

# Check DB connection
psql postgresql://phishguard:password@localhost:5432/phishguard_db -c "SELECT 1"

# Manually test
cd backend && source venv/bin/activate
uvicorn main:app --reload
```

### Frontend shows blank page
```bash
# Check browser console for errors
# Verify API URL in .env
cat frontend/.env

# Rebuild
cd frontend && npm run build
```

### Model not loading (rule-based fallback active)
```bash
# Check model path
ls -la ml/models/

# Ensure paths in backend/.env match actual files
cat backend/.env | grep MODEL_PATH
```

### Database tables missing
```bash
# Tables auto-create on startup in dev mode
# For production, run:
cd backend && source venv/bin/activate
alembic upgrade head
```

### CORS errors in browser
```bash
# Add your frontend URL to ALLOWED_ORIGINS in backend/.env
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### Port already in use
```bash
# Find and kill process using port 8000
lsof -ti:8000 | xargs kill -9
# Port 3000
lsof -ti:3000 | xargs kill -9
```
