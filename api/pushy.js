import { createHash } from 'node:crypto';

const PUSHY_URL = 'https://api.pushy.me/push';

// Keep this algorithm in sync with the driver's PushyPlugin topic naming.
export function getPushyTopicForArea(area) {
  const normalizedArea = String(area || '').trim().toLowerCase();
  if (!normalizedArea) throw new Error('A driver area is required to build a Pushy topic.');

  let slug = normalizedArea
    .replace(/[^a-z0-9._-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '');
  if (!slug) slug = 'area';
  slug = slug.slice(0, 60).replace(/[_.-]+$/g, '') || 'area';

  const digest = createHash('sha256').update(normalizedArea).digest('hex').slice(0, 12);
  return `drivers_${slug}_${digest}`;
}

export async function sendDriverOrderPush({ env = process.env, area, orderId, title, body, url }) {
  const apiKey = env.PUSHY_SECRET_API_KEY;
  if (!apiKey) {
    const error = new Error('Pushy is not configured on the API server.');
    error.code = 'PUSHY_NOT_CONFIGURED';
    error.status = 503;
    throw error;
  }

  const topic = getPushyTopicForArea(area);
  const response = await fetch(`${PUSHY_URL}?api_key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: `/topics/${topic}`,
      data: { title, message: body, orderId: String(orderId), area, url },
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.success) {
    const error = new Error(`Pushy rejected the notification (${response.status}).`);
    error.code = 'PUSHY_SEND_FAILED';
    error.status = 502;
    throw error;
  }
  return result;
}
