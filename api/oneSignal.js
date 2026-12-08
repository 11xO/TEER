const ONESIGNAL_URL = 'https://api.onesignal.com/notifications';

export async function sendDriverOrderPush({ env = process.env, area, orderId, title, body, url }) {
  if (!env.ONESIGNAL_APP_ID || !env.ONESIGNAL_REST_API_KEY) {
    const error = new Error('OneSignal is not configured on the API server.');
    error.code = 'ONESIGNAL_NOT_CONFIGURED';
    error.status = 503;
    throw error;
  }

  const response = await fetch(ONESIGNAL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Key ${env.ONESIGNAL_REST_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      app_id: env.ONESIGNAL_APP_ID,
      target_channel: 'push',
      filters: [{ field: 'tag', key: 'area', relation: '=', value: area }],
      headings: { en: title },
      contents: { en: body },
      data: { orderId, area },
      url,
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    const error = new Error(`OneSignal rejected the notification (${response.status}).`);
    error.code = 'ONESIGNAL_SEND_FAILED';
    error.status = 502;
    error.details = details.slice(0, 500);
    throw error;
  }
  return response.json();
}
