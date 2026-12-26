# Deployment

[Back to README](../README.md)

## Deployment

The frontend and backend deploy as separate services.

### Backend on Render

1. Create a Blueprint from this repository using `render.yaml` (`rootDir: backend`, `buildCommand: npm ci`, `startCommand: npm start`, `healthCheckPath: /api/v1/health`).
2. Add `MONGODB_URI` as a secret environment variable in the Render dashboard.
3. Ensure MongoDB Atlas network access allows connections from Render.
4. Verify the deployment at `https://<your-render-service>.onrender.com/api/v1/health`.

Render's health check confirms that the HTTP service responds; inspect the JSON `database` field separately to confirm MongoDB connectivity before testing account features.

### Frontend on Vercel

1. Import this repository in Vercel and set the root directory to `frontend`.
2. `frontend/vercel.json` configures the Vite install (`npm ci`), build (`npm run build`), and output (`dist`).
3. Set `VITE_API_URL` to your deployed backend URL (for example, `https://mytime-hc8c.onrender.com`) for Production and Preview environments.

Vite embeds `VITE_*` values into the frontend bundle at build time; update the appropriate Vercel environment and redeploy after changing the backend URL.

