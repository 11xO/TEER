const MAX_LOCATION_LENGTH = 180;

function location(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, MAX_LOCATION_LENGTH) : '';
}

export function driverTopicForArea(area) {
  if (typeof area !== 'string' || !area.trim()) return null;
  const encoded = encodeURIComponent(area.trim()).replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
  return `drivers-${encoded}`;
}

export function buildOrderNotification(order) {
  if (!order || typeof order !== 'object') return null;
  const area = typeof order.customerArea === 'string' ? order.customerArea.trim() : '';
  const pickup = location(order.from || order.fromAddr);
  const dropoff = location(order.to || order.toAddr);
  const topic = driverTopicForArea(area);
  if (!topic || !pickup || !dropoff) return null;

  return {
    topic,
    title: '🚗 طلب جديد محتاجك!',
    body: `📍 الاستلام: ${pickup} ← 🎯 التوصيل: ${dropoff}`,
  };
}
