# Node API deployment on Fly.io

The customer UI can remain on GitHub Pages while the existing Express API runs on Fly.io. This service handles Pushy notifications, optional WhatsApp verification, and WebSocket events. The Pushy key stays in Fly secrets, never in the browser bundle or APK.

## First deployment

1. Install `flyctl`, sign in with `fly auth login`, and open a terminal at the TEER repository root.
2. Change `app` in [fly.toml](../fly.toml) to a globally unique Fly app name. Create the app with `fly apps create <your-app-name>`.
3. Create the persistent volume before the first deploy:

   ```sh
   fly volumes create teer_data --region fra --size 1 --app <your-app-name>
   ```

4. Set the Pushy key as a Fly secret (or add it under the app's Secrets in the Fly dashboard):

   ```sh
   fly secrets set PUSHY_SECRET_API_KEY=<rotated-pushy-key> --app <your-app-name>
   ```

   If WhatsApp verification is enabled, also set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SERVICE_SID` as secrets.
5. Deploy and check the generated public hostname:

   ```sh
   fly deploy --app <your-app-name>
   fly status --app <your-app-name>
   ```

   `fly.toml` uses Frankfurt (`fra`), port `3001`, and mounts the volume at `/data`. The default hostname is `https://<your-app-name>.fly.dev`. The app is configured to keep one Machine running. Keep it at one Machine while using this local SQLite database and volume: Fly Volumes are attached to one Machine and are not replicated.

## Runtime configuration

`fly.toml` configures the non-secret runtime values:

```text
NODE_ENV=production
API_HOST=0.0.0.0
PORT=3001
API_STORE_PATH=/data/auth.sqlite
APP_ORIGIN=https://11xo.github.io
API_ALLOWED_ORIGINS=https://11xo.github.io,https://localhost
```

The Docker image runs `npm run api` and builds `dist` for the production API service. The Docker container's root filesystem is replaceable, so `API_STORE_PATH` must remain on the mounted `/data` volume to preserve challenges, sessions, and rate limits across deployments.

## Point the customer app at Fly.io

After deployment, set the GitHub repository **Variable** `API_BASE_URL` to `https://<your-app-name>.fly.dev/api`. The GitHub Pages workflow uses it to build the customer web app. For a customer APK, set the same URL as `VITE_API_BASE_URL` before building.

Push to `main` (or manually run the Pages workflow) to publish the updated web app. Redeploy API changes with `fly deploy` from the repository root. GitHub Secrets do not automatically become Fly runtime secrets; set `PUSHY_SECRET_API_KEY` in Fly. No Render API key, Railway service, Cloudflare Worker, or GitHub deploy token is required.

## Retire old Firebase notification functions

The local TEER source no longer exports a Firebase notification function. If an older function is still deployed, remove it after confirming Fly notifications work:

```sh
# Run from TEER, with the correct Firebase project selected
firebase functions:delete notifyDriversOnOrder --region us-central1

# Run from Driver-TEER if this old function was deployed there
firebase functions:delete sendOrderNotification --region us-central1
```

Confirm the CLI prompt. Removing local source alone does not remove a function already deployed to Firebase.
