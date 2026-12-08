import { getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { logger } from 'firebase-functions';
import { onValueCreated } from 'firebase-functions/v2/database';
import { buildOrderNotification } from './notifications.js';

if (!getApps().length) initializeApp();

function appUrls() {
  let base;
  try { base = new URL(process.env.APP_ORIGIN); }
  catch { throw new Error('APP_ORIGIN must be set to the HTTPS base URL of the customer app.'); }
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) throw new Error('APP_ORIGIN must be a valid HTTPS base URL.');
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  return {
    icon: new URL('icons/logo-192.webp', base).href,
    link: new URL('#orders', base).href,
  };
}

export const notifyDriversOnOrder = onValueCreated({
  ref: '/orders/{orderId}',
  instance: 'family-4ff2a-default-rtdb',
}, async (event) => {
  const order = event.data.val();
  // New orders are delivered directly through driver_notifications/{area}.
  // Keep this function as a no-op for backward-compatible deployments.
  if (order?.status !== 'ready_for_driver' || order.directNotification === true) return;

  const notification = buildOrderNotification(order);
  if (!notification) {
    logger.warn('Skipping driver push for an order without an area or pickup/dropoff location.', { orderId: event.params.orderId });
    return;
  }

  const urls = appUrls();
  await getMessaging().send({
    topic: notification.topic,
    notification: { title: notification.title, body: notification.body },
    data: {
      title: notification.title,
      body: notification.body,
      url: urls.link,
      orderId: String(event.params.orderId),
    },
    webpush: {
      notification: {
        title: notification.title,
        body: notification.body,
        icon: urls.icon,
        badge: urls.icon,
        dir: 'rtl',
        lang: 'ar',
        tag: `order-${event.params.orderId}`,
      },
      fcmOptions: { link: urls.link },
    },
  });
  logger.info('Sent driver push for a new order.', { orderId: event.params.orderId, topic: notification.topic });
});
