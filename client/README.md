# SkillArena Frontend (React + Vite)

Frontend single-page application for the SkillArena Student Task & Competition Platform, configured for deployment on **Vercel**.

## Scripts

```bash
npm install      # Install dependencies (requires Node.js >= 20.19.0)
npm run dev      # Start Vite dev server on http://localhost:5173 (proxies /api -> localhost:5000)
npm run build    # Build production bundle to dist/
npm run lint     # Run oxlint
npm run preview  # Preview production build locally
```

## Environment Variables

Copy `.env.example` to `.env` for local configuration:

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend base URL in production (e.g. `https://your-render-service.onrender.com`). Leave empty locally to use Vite's `/api` proxy. |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID for `@react-oauth/google`. |

## Vercel Deployment Settings

- **Root Directory**: `client`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Routing**: Client-side routes are handled by [`vercel.json`](./vercel.json).

See the root [README.md](../README.md) for the full Render + Vercel deployment walkthrough.
