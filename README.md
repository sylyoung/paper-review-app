# Paper Review App

A collaborative web app for research group paper review meetings. Multiple reviewers can read papers, write structured reviews, vote, and discuss live during meetings.

## Features

- **Multi-reviewer support** — identify by name (stored in localStorage)
- **10-field structured review form** — matching conference template (ICLR/NeurIPS style)
- **Auto-save drafts** — reviews save on blur, submit when ready
- **Real-time meeting view** — SSE-powered live updates when reviews are submitted or notes are added
- **Aggregate scoring** — avg rating, recommendation distribution per paper
- **Divergence highlighting** — reviewers with ratings >2 from average are flagged in amber

## Local Development

### Prerequisites
- Python 3.12+
- Node.js 20+

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — the Vite dev server proxies `/api` to the backend.

## Production Build

```bash
cd frontend && npm run build
cd ..
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

FastAPI serves the built React app from `frontend/dist/` with SPA fallback.

## Deploy to Render

1. Push this repository to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Connect your GitHub repo — Render auto-detects the `Dockerfile`
4. Add environment variable `ALLOW_ORIGINS` = your Render service URL (e.g. `https://paper-review-app.onrender.com`)
5. Render will build and deploy automatically on every push to `main`

The `render.yaml` configures a persistent disk at `/data` for the SQLite database.

## Review Form Fields

1. Summary of Paper
2. Main Review
3. Summary of Review
4. Correctness (1–4)
5. Technical Novelty & Significance (1–4)
6. Empirical Novelty & Significance (1–4 or N/A)
7. Flag for Ethics Review (checkbox)
8. Recommendation (6 options)
9. Rating (1–10, step 0.5)
10. Confidence (1–5)

## Directory Structure

```
投票/
├── backend/              # FastAPI + SQLite
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── crud.py
│   └── routers/
├── frontend/             # React 18 + TypeScript + Vite + Tailwind
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── hooks/
│       └── api/
├── Dockerfile
├── render.yaml
└── README.md
```
