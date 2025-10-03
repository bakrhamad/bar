# نظام المحاسبة والمخزن — نسخة MVP (Accounting + Inventory)

هذا المشروع عبارة عن نسخة MVP (واجهة React + Backend Node/Express + SQLite) قابلة للتشغيل محليًا أو رفعها على سيرفر.

## محتويات الحزمة
- `/server` — الخادم (Node.js + Express + SQLite)
  - `server.js`
  - `schema.sql`
  - `package.json`
  - سيتم إنشاء `data.db` تلقائياً عند التشغيل
- `/client` — الواجهة (Vite + React)
  - `index.html`, `src/...`
- هذا المشروع مُعد للتشغيل المحلي سريعاً. لاحقاً يمكنك تعديل لربطه مع PostgreSQL أو Supabase للإنتاج.

---

## تشغيل محلي (مختصر)
1. تأكد أنك مثبت Node.js (v18+ مستحسن) و npm.
2. افتح الطرفية في مجلد `server`:
   ```bash
   cd server
   npm install
   npm start
   ```
   الخادم سيعمل على `http://localhost:4000` (افتراضي).
3. في نافذة طرفية أخرى:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   الواجهة ستعمل محليًا (عادة على http://localhost:5173). الواجهة تتصل بالـ API عبر `/api/...` (proxy أثناء التطوير).

---

## نشر على سيرفر Ubuntu (خطوات عامة)
1. جهّز سيرفر (مثلاً Ubuntu 22.04). سجل دخول SSH:
   ```bash
   ssh user@your_server_ip
   sudo apt update && sudo apt upgrade -y
   ```
2. ثبّت Node.js (مثال Node 18):
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs build-essential
   ```
3. ثبّت Nginx و PM2:
   ```bash
   sudo apt install -y nginx
   sudo npm install -g pm2
   ```
4. ارفع ملفات المشروع إلى السيرفر:
   - عبر `git clone` من GitHub، أو
   - عبر `scp` لرفع ملف ZIP:
     ```bash
     scp accounting_inventory_mvp.zip user@your_server_ip:/home/user/
     ssh user@your_server_ip
     unzip accounting_inventory_mvp.zip -d ~/accounting_inventory_mvp
     ```
5. على السيرفر:
   ```bash
   cd ~/accounting_inventory_mvp/server
   npm install
   # شغّل الخادم عبر pm2
   pm2 start server.js --name acct-server
   pm2 save
   pm2 startup
   ```
6. بناء الواجهة ونشرها عبر Nginx:
   ```bash
   cd ~/accounting_inventory_mvp/client
   npm install
   npm run build
   # ستنشأ مجلد client/dist
   sudo mkdir -p /var/www/accounting_mvp
   sudo cp -r dist/* /var/www/accounting_mvp/
   ```
7. إعداد Nginx (ملف جديد):
   ```nginx
   server {
     listen 80;
     server_name example.com www.example.com;

     root /var/www/accounting_mvp;
     index index.html;

     location / {
       try_files $uri $uri/ /index.html;
     }

     location /api/ {
       proxy_pass http://127.0.0.1:4000/;
       proxy_http_version 1.1;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```
   ثم:
   ```bash
   sudo ln -s /etc/nginx/sites-available/your_conf /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```
8. (اختياري) تفعيل HTTPS باستخدام Certbot:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d example.com -d www.example.com
   ```

## ملاحظات هامة
- SQLite مناسب للاختبارات والمشاريع الصغيرة؛ في بيئة إنتاجية مع عدة نسخ للخادم استخدم PostgreSQL.
- ملف `data.db` يجب أن يبقى في مكان ثابت ويُؤمن النسخ الاحتياطي الدوري.
- تأمين الـ API عبر HTTPS + إضافة مصادقة (JWT) وصلاحيات للمستخدمين.
- إذا تريد، أساعدك برفع المشروع على سيرفر (أرسل لي صلاحيات GitHub أو أرشدك خطوة بخطوة) أو أنشر لك نسخة جاهزة على خدمة Render/Railway.

