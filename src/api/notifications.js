export function buildNewOrderNotification(order) {
  const pickupLocation = String(order.isShipping ? order.fromAddr || order.from : order.from || '').trim();
  const deliveryLocation = String(order.isShipping ? order.toAddr || order.to : order.to || '').trim();
  return {
    title: 'تم إنشاء طلب جديد',
    body: `موقع الاستلام: ${pickupLocation || 'غير محدد'} — موقع التوصيل: ${deliveryLocation || 'غير محدد'}`,
    pickupLocation,
    deliveryLocation,
    icon: './icons/logo-192.webp',
  };
}

export async function sendExternalNotification(order, notification = buildNewOrderNotification(order)) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;

  let permission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch {
      return false;
    }
  }
  if (permission !== 'granted') return false;

  const options = {
    body: notification.body,
    icon: notification.icon,
    badge: notification.icon,
    dir: 'rtl',
    lang: 'ar',
    tag: `order-${order.id}`,
    data: { url: './#orders' },
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration.active) {
        registration.active.postMessage({ type: 'SHOW_EXTERNAL_NOTIFICATION', notification: options });
        return true;
      }
    }
  } catch (error) {
    console.error('Could not send external notification through the service worker', error);
  }

  try {
    new Notification(notification.title, options);
    return true;
  } catch (error) {
    console.error('Could not send external notification', error);
    return false;
  }
}
import { request } from './http.js';


export function sendDriverOrderPush(order, notification = buildNewOrderNotification(order)) {
  return request('/notifications/driver-order', {
    method: 'POST',
    body: {
      area: String(order.requestedDriverArea || order.customerArea || order.area || '').trim(),
      orderId: String(order.id),
      title: notification.title,
      body: notification.body,
      url: `${location.origin}${location.pathname}#orders`,
    },
  });
}
