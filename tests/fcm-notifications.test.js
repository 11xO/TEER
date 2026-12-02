import assert from 'node:assert/strict';
import test from 'node:test';
import { buildOrderNotification, driverTopicForArea } from '../functions/notifications.js';

test('new order notification includes readable pickup and dropoff locations', () => {
  const notification = buildOrderNotification({
    customerArea: 'مدينة نصر',
    from: 'شارع عباس العقاد',
    to: 'مكرم عبيد',
  });

  assert.ok(notification.body.includes('الاستلام: شارع عباس العقاد'));
  assert.ok(notification.body.includes('التوصيل: مكرم عبيد'));
  assert.equal(notification.topic, driverTopicForArea('مدينة نصر'));
});

test('order notification supports shipping address fields and rejects incomplete routing', () => {
  assert.ok(buildOrderNotification({ customerArea: 'القاهرة', fromAddr: 'التحرير', toAddr: 'المعادي' }));
  assert.equal(buildOrderNotification({ customerArea: 'القاهرة', from: 'التحرير' }), null);
  assert.equal(buildOrderNotification({ from: 'التحرير', to: 'المعادي' }), null);
});

test('area topics are deterministic and safe for FCM topic names', () => {
  const topic = driverTopicForArea("القاهرة (شرق)!");
  assert.match(topic, /^drivers-[A-Za-z0-9._~%-]+$/);
  assert.equal(topic, driverTopicForArea(" القاهرة (شرق)! "));
  assert.equal(driverTopicForArea('  '), null);
});
