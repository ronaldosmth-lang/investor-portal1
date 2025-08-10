# Deploy to Railway (Free) — Beginner Guide

## 1) Put this code on GitHub
- Create a new repo on https://github.com (e.g., `investor-portal`).
- Click **Add file → Upload files** and upload everything in this folder (not the ZIP).
- Confirm you can see `server.js`, `package.json`, `db.js`, `views/`, `public/`, `admin/` on GitHub.

## 2) Create a Railway project
- Go to https://railway.app and sign in with GitHub.
- Click **New Project → Deploy from Repo** and choose your repo.

## 3) Set environment variables
- Open your service → **Variables** → **New Variable**:
  - `SESSION_SECRET` = any random secret (e.g., `super_secret_123`)
  - (Optional) `DATABASE_FILE` = `/mnt/data/data.sqlite`

> Note: Railway stores files in `/mnt/data`, which persists on the free tier. Your SQLite DB will survive restarts.

## 4) First deploy & seed demo data
- Railway will build and deploy automatically.
- After it's live, open your service → **Shell** and run:
  ```bash
  npm run seed
  ```
- Visit your service URL → **Investor Area** → enter access code `346791ace`.

## 5) Add investors later
- In the Railway **Shell**, run:
  ```bash
  npm run create:investor
  ```
- Follow prompts (name, currency, code). Share the code with your investor.

## Troubleshooting
- If the app fails to boot, check **Logs**. Common fixes:
  - Make sure Node version is modern on Railway (detected automatically).
  - Ensure `SESSION_SECRET` is set.
  - If your DB path is wrong, set `DATABASE_FILE=/mnt/data/data.sqlite`.
