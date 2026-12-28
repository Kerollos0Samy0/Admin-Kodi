# دليل تشغيل وربط متجر Kodi + لوحة الأدمن والحسابات (Supabase)

هذا النظام مقسوم إلى تطبيقين منفصلين تماماً للأمان:
1. **`Kodi-Store` (المتجر العام):** للعملاء فقط — يرسل الطلبات الجديدة (`INSERT` فقط)، ولا يملك أي صلاحية لقراءة أو تعديل طلبات العملاء أو الحسابات.
2. **`Kodi-Admin` (لوحة الأدمن والحسابات):** مشروع مستقل يُرفع على رابط منفصل تماماً، ولا يفتح إلا بتسجيل دخول لحساب أدمن مصرح به.

---

## الخطوة 1: تجهيز قاعدة البيانات في Supabase
1. ادخل على مشروعك في [Supabase](https://supabase.com/dashboard).
2. من القائمة الجانبية افتح **SQL Editor** ⬅️ **New Query**.
3. للتركيب الجديد: انسخ محتوى الملف `Kodi-Store/supabase/schema.sql` بالكامل والصقه في المحرر واضغط **Run**.
4. **لتحديث قاعدة بيانات مفعّلة مسبقاً:** شغّل ملفات الترقية بالترتيب حسب الحاجة: `upgrade_v3.sql` (حماية الأسعار والشحن)، `upgrade_v3_visits.sql` (عداد زيارات المتجر)، و`upgrade_v5.sql` (الشحن المجاني من 1000 ج.م).

---

## الخطوة 2: إنشاء حساب الأدمن وتفعيله
1. من القائمة الجانبية في Supabase افتح **Authentication** ⬅️ **Users** ⬅️ **Add user** ⬅️ **Create new user**.
2. اكتب إيميل وباسورد قوي لحسابك كأدمن واضغط **Create user**.
3. انسخ الـ **User UID** الخاص بالحساب الذي تم إنشاؤه.
4. ارجع إلى **SQL Editor** ونفّذ هذا الأمر (مع استبدال القيم ببياناتك):
```sql
insert into public.admin_users (user_id, email)
values ('PUT-YOUR-USER-UUID-HERE', 'admin@kodi.eg');
```

---

## الخطوة 3: ربط المتجر (`Kodi-Store`)
1. من Supabase افتح **Project Settings** ⬅️ **API Keys** وانسخ:
   - **Project URL**
   - **Publishable key (`anon` / `VITE_SUPABASE_PUBLISHABLE_KEY`)** *(لا تستخدم `service_role / secret` أبداً في الواجهة الأمامية!)*
2. في لوحة **Vercel** الخاصة بمشروع **Kodi-Store** ⬅️ **Settings** ⬅️ **Environment Variables**:
   - أضف `VITE_SUPABASE_URL`
   - أضف `VITE_SUPABASE_PUBLISHABLE_KEY` (أو `VITE_SUPABASE_ANON_KEY`)
   - ثم اضغط **Redeploy**.

---

## الخطوة 4: رفع لوحة الأدمن والحسابات (`Kodi-Admin`) على رابط منفصل
1. ارفع مجلد `Kodi-Admin` على **Repository خاص (Private)** جديد على GitHub.
2. اربطه بمشروع **جديد ومستقل** على Vercel (سيأخذ رابطاً منفصلاً تماماً عن رابط المتجر).
3. أضف فيه نفس المتغيرين `VITE_SUPABASE_URL` و`VITE_SUPABASE_PUBLISHABLE_KEY` ثم اعمل Deploy.
4. افتح رابط الأدمن وسجّل الدخول بالإيميل والباسورد اللذين أنشأتهما في الخطوة 2.
5. عند فتح أي طلب OnePiece يحتوي على صورة مرفوعة، ستظهر صورة التصميم مع زر **فتح/تحميل** وزر **حذف من المساحة** لتوفير المساحة بعد الطباعة.
