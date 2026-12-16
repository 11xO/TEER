# Pushy order notifications

The customer app posts order notification data to `/api/notifications/driver-order`. The API server sends the Pushy request to the area topic; the Pushy API key is never included in the browser bundle or APK.

Push notifications are sent by the Node API on Fly.io, not by a Firebase Cloud Function. Configure the Pushy key as a Fly secret:

- For local development, set `PUSHY_SECRET_API_KEY` in `api/.env` (copy the variable from `.env.example`).
- For production, set `PUSHY_SECRET_API_KEY` with `fly secrets set` or in the Fly dashboard. See [NODE_DEPLOYMENT.md](./NODE_DEPLOYMENT.md).

The topic is generated from the requested driver area as `drivers_<normalized-area>_<sha256-prefix>` and matches the Android driver's `PushyPlugin` topic algorithm. Customer trip orders use `requestedDriverArea`; other order types use the customer's area.

Never put the key in a `VITE_` variable, frontend source, Firebase Realtime Database, or Android resources. Rotate any key that was pasted into chat or committed to source control. If an older Firebase notification function is still deployed, remove it separately; deleting local source does not remove a deployed function.
