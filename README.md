# لبسني
متجر ملابس (`index.html`) ولوحة تحكم (`admin.html`). HTML/CSS/JS من غير build.

## تجربة محلية
`python3 -m http.server` ثم افتح http://localhost:8000
الوضع التجريبي: الأدمن مفتوح من غير كلمة سر، والبيانات في متصفحك فقط.

## الرفع على GitHub
اعمل ريبو فاضي اسمه `labsny` على github.com/new ثم من داخل الفولدر:

    git init
    git add .
    git commit -m "first version"
    git branch -M main
    git remote add origin https://github.com/USERNAME/labsny.git
    git push -u origin main

بعدها: Settings ← Pages ← Deploy from a branch ← main / root.

## التشغيل الحقيقي (Supabase)
1. اعمل مشروع على supabase.com وشغّل `supabase.sql` في SQL Editor.
2. حط Project URL و anon key في `config.js` (ممنوع تحط service_role key).
3. Authentication ← URL Configuration: ضيف رابط موقعك.
4. لزرار Google: فعّل الـ provider من Authentication.
5. اعمل حساب من الموقع، ثم ضيف نفسك في `admins` (آخر سطر في ملف SQL).
