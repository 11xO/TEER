# إشعارات الطلبات عبر FCM

تراقب `notifyDriversOnOrder` إنشاء عناصر جديدة في `orders` على قاعدة Realtime Database الأساسية (`family-4ff2a-default-rtdb`). عند إنشاء طلب بحالة `ready_for_driver`، ترسل Cloud Function إشعار Web Push إلى موضوع منطقة العميل. عنوان الإشعار جذاب، ونصه يعرض موقعي الاستلام والتوصيل، وأيقونته `icons/logo-192.webp`. إرسال FCM يتم بصلاحيات Firebase Admin في الخادم، ولا تُضمّن بيانات اعتماد خدمة في حزمة العميل.

## إعداد ونشر الدالة

1. ثبّت Firebase CLI وسجّل الدخول إلى حساب لديه صلاحية نشر Cloud Functions وإدارة المشروع `family-4ff2a`.
2. من جذر المستودع شغّل:

   ```sh
   npm install --prefix functions
   ```

3. أنشئ `functions/.env.family-4ff2a` محلياً، واضبط `APP_ORIGIN` على رابط HTTPS الأساسي لتطبيق Teer. أدرج مسار المشروع عند النشر على GitHub Pages:

   ```dotenv
   APP_ORIGIN=https://11xo.github.io/TEER/
   ```

4. انشر إلى مشروع قاعدة الطلبات:

   ```sh
   firebase deploy --only functions --project family-4ff2a
   ```

لا تحتاج الدالة إلى مفتاح Service Account محفوظ كملف؛ تستخدم هوية بيئة Cloud Functions. تأكد من تفعيل Cloud Functions وCloud Messaging في المشروع، ومن امتلاك هوية تشغيل الدالة إذن إرسال رسائل FCM. لا تضع `APP_ORIGIN` أو أي اعتماد خادمي في متغيرات `VITE_`.

## اشتراك تطبيق السائق

لا يحتوي هذا المستودع على تطبيق السائق أو تسجيل رموزه، لذلك يلزم أن يشترك تطبيق السائق بعد التحقق من هوية السائق في الموضوع نفسه الذي تستعمله الدالة. اسم الموضوع هو `drivers-` متبوعاً بـ `encodeURIComponent(area.trim())`، مع ترميز الأحرف `!'()*` إلى `%HH` بأحرف كبيرة. مثال اشتراك موثوق من خادم تطبيق السائق:

```js
await getMessaging().subscribeToTopic([driverFcmToken], driverTopicForArea(driverArea));
```

استورد `driverTopicForArea` من `functions/notifications.js` أو طبّق قاعدة الترميز نفسها في خدمة اشتراك السائق. لا تسمح لعميل غير موثّق بالاشتراك أو بتحديد منطقة غير مصرح بها. يجب أن يستخدم تطبيق السائق مشروع FCM نفسه `family-4ff2a`؛ الرموز الصادرة من مشروع Firebase مختلف لا تستقبل رسائل هذا المشروع من دون إعداد إرسال بين المشاريع.

اختبارات تحويل الطلب إلى عنوان/نص وموضوع FCM تعمل محلياً عبر `npm test`، ولا ترسل إشعارات فعلية.
