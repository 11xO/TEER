# إخراج APK

تم تجهيز تطبيق العميل كـ Capacitor Android.

```powershell
npm install
npm run android:add       # مرة واحدة فقط
npm run android:apk       # dist + APK debug
npm run android:apk:release
```

يتطلب ذلك Android Studio/SDK وJava، وتكون ملفات Android داخل `android/` وملف debug داخل `android/app/build/outputs/apk/debug/`.

قناة الطلبات الجديدة هي Realtime Database مباشرة عبر `driver_notifications/{area}/{orderId}`؛ لم يعد FCM مصدر الإشعار للطلبات الجديدة.
