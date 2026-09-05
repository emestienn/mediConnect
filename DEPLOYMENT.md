# Deploying MediConnect

This repo has three deployable pieces:

| Piece | Where | Type |
|---|---|---|
| `server/` (Express API + Socket.io) | Render | Web service |
| `bot/` (Telegram bot) | Render | Background worker (optional, paid plan) |
| `client/` (Next.js) | Vercel | Static/serverless |

There's a chicken-and-egg step: the backend needs the frontend's URL (`CLIENT_URL`, for CORS) and the frontend needs the backend's URL (`NEXT_PUBLIC_API_URL`). Deploy the backend first with a placeholder `CLIENT_URL`, then the frontend, then come back and fix `CLIENT_URL`.

## 0. Push to GitHub

Render and Vercel both deploy from a git remote.

```bash
git remote add origin <your-github-repo-url>
git push -u origin main
```

## 1. Backend — Render

Render can read [`render.yaml`](render.yaml) at the repo root as a Blueprint (New → Blueprint, point it at this repo), which sets up the `mediconnect-server` web service (and the optional `mediconnect-bot` worker). Or configure the web service manually:

- **Root directory:** `server`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Health check path:** `/api/health`

Set these environment variables in the Render dashboard (Blueprint marks them `sync: false` so you fill them in there):

- `MONGODB_URI` — your Atlas connection string
- `JWT_SECRET`, `JWT_REFRESH_SECRET` — random 32+ char strings (Render can auto-generate these if using the Blueprint)
- `CLIENT_URL` — set to `http://localhost:3000` for now; you'll update this after step 2
- `TELEGRAM_BOT_TOKEN`, `GEMINI_API_KEY`, SMTP/CLICK/PAYME vars — as needed, see `server/.env.example`

Don't add a `SERVER_URL` env var or try to link it to "this service" in Render's UI — Render already injects `RENDER_EXTERNAL_URL` (the service's own `https://...` URL) into every web service automatically, and the server falls back to it on its own. (Render's "link to service" env var feature only supports linking `host`/`port`/`connectionString`/`hostport`, not a full URL — trying to wire one up manually is what produces a `fromService.property invalid` Blueprint error.)

**Known limitation:** file uploads (avatars, documents, licenses) are written to local disk (`server/uploads`). Render's filesystem is ephemeral — uploaded files are lost on every redeploy/restart unless you attach a [Render persistent disk](https://render.com/docs/disks) to `server/uploads`, or migrate storage to Cloudinary/S3. Fine for a demo, not for real user data.

## 2. Frontend — Vercel

Import the repo in Vercel and set:

- **Root directory:** `client`
- **Framework preset:** Next.js (auto-detected)

Environment variables (Project Settings → Environment Variables, see `client/.env.local.example`):

- `NEXT_PUBLIC_API_URL` = `https://<your-render-service>.onrender.com/api`
- `NEXT_PUBLIC_SOCKET_URL` = `https://<your-render-service>.onrender.com`

Deploy. Note the resulting Vercel URL (e.g. `https://mediconnect.vercel.app`).

## 3. Close the loop

Back in Render, update the backend's `CLIENT_URL` to your real Vercel URL (comma-separate if you need more than one origin, e.g. a custom domain plus Vercel's preview deployments). Redeploy the backend.

## 4. Telegram bot (optional)

The bot uses long-polling, so it needs to run as a persistent process — Render's free web-service tier isn't suitable (it spins down when idle) and free tier has no background workers. Either upgrade to a paid worker plan for the `mediconnect-bot` service in `render.yaml`, or skip it for now; the rest of the app works without it. Set `TELEGRAM_BOT_TOKEN` and `API_URL` (pointing at the deployed backend's `/api`) when you do run it.

## Security note

`server/.env.example` previously had a real Telegram bot token and a live-looking MongoDB URI committed in plaintext — both have been replaced with placeholders. If that token was ever pushed to a remote or shared, rotate it via [@BotFather](https://t.me/BotFather) before going live.
