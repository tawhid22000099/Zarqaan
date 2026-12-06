# ZARQAAN — Vercel + Neon PostgreSQL + Cloudinary Deployment Guide

এই গাইড অনুসরণ করে আপনি ZARQAAN ই-কমার্স ওয়েবসাইটটি **Vercel** (Frontend + Admin Panel), **Neon PostgreSQL** (Database) এবং **Cloudinary** (Image Storage)-তে সম্পূর্ণ আলাদা ক্লাউড সার্ভিস হিসেবে ডিপ্লয় করতে পারবেন।

---

## ১. Neon PostgreSQL ডাটাবেজ সেটআপ
1. https://neon.tech এ লগইন করে **Create Project** করুন (যেমন: নাম `zarqaan-db`, Region: `Singapore (ap-southeast-1)` — বাংলাদেশের জন্য সবচেয়ে দ্রুত)।
2. **Connect** বাটনে ক্লিক করে **Pooled connection** (`postgresql://...`) স্ট্রিংটি কপি করুন।
3. আপনার লোকাল `.env` ফাইলের `DATABASE_URL="..."` লাইনে ওই লিংকটি বসিয়ে দিন।

---

## ২. ডাটাবেজ টেবিল তৈরি (Push) ও প্রাথমিক ডাটা সিড (Seed)
টার্মিনালে `zarqaan-ecommerce` ফোল্ডারে গিয়ে নিচের কমান্ড দুইটি রান করুন:
```bash
npm run db:push
npm run db:seed
```
এতে Neon PostgreSQL-এ সবগুলো টেবিল তৈরি হয়ে যাবে এবং ডিফল্ট ডাটা যুক্ত হবে:
- **Admin Login:** `Zarqaan` / `shopl`
- **Settings Gate:** `Zarqaan` / `shop`

---

## ৩. Cloudinary ইমেজ স্টোরেজ সেটআপ
1. https://cloudinary.com এ লগইন করে Dashboard থেকে **Cloud Name**, **API Key** এবং **API Secret** কপি করুন।
2. লোকাল `.env` ফাইলে (এবং পরে Vercel Environment Variables-এ) বসিয়ে দিন:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

*(সকল ছবি Cloudinary-এর `zarqaan` ফোল্ডারে স্থায়ীভাবে সংরক্ষিত হবে। ওয়েবসাইটের অ্যাডমিন প্যানেল থেকে কোনো পণ্য, গ্রুপ কভার, লোগো, ব্যানার ছবি, রিভিউ বা পুরোনো মাসিক অর্ডার ডিলিট/পরিবর্তন করলে — এবং অন্য কোনো প্রোডাক্ট বা অর্ডার হিস্ট্রিতে ব্যবহার না থাকলে — ওই ছবি স্বয়ংক্রিয়ভাবে Cloudinary থেকেও ডিলিট হয়ে যাবে। লোকাল ডেভেলপমেন্টে Cloudinary খালি থাকলে অটোমেটিক `public/uploads`-এ সেভ হবে।)*

---

## ৪. Vercel-এ ডিপ্লয়মেন্ট (Deploy)
1. `zarqaan-ecommerce` প্রজেক্টটি আপনার একটি Private GitHub রিপোজিটরিতে Push করুন (`.env` ফাইলটি `.gitignore` করা থাকায় GitHub-এ যাবে না)।
2. https://vercel.com এ গিয়ে GitHub রিপোজিটরিটি Import করুন।
3. **Project Settings -> Environment Variables**-এ নিচের ভেরিয়েবলগুলো যোগ করুন:
   - `DATABASE_URL` *(Neon Pooled URL)*
   - `JWT_ADMIN_SECRET`
   - `JWT_SETTINGS_SECRET`
   - `JWT_CUSTOMER_SECRET`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `NEXT_PUBLIC_APP_URL` *(আপনার Vercel ডোমেইন, যেমন: `https://zarqaan.vercel.app`)*
4. **Deploy** বাটনে ক্লিক করুন (`npm run build` স্বয়ংক্রিয়ভাবে `prisma generate && next build` রান করবে)।
5. ডিপ্লয় শেষে `/admin/login`-এ প্রবেশ করে **Settings -> Password Management** থেকে অ্যাডমিন ও সেটিংস পাসওয়ার্ড পরিবর্তন করে নিন।
6. `/api/health` ওপেন করে দেখুন `{ "ok": true, "database": "connected", "storage": "cloudinary" }` দেখাচ্ছে কি না।

---

## ৫. ভবিষ্যতে VPS-এ স্থানান্তর গাইড (Ubuntu + PM2 + Nginx)
আপনি চাইলে যেকোনো সময় Vercel থেকে একটি VPS সার্ভারে (যেমন: Contabo, DigitalOcean, Hetzner, AWS EC2) কোনো কোড পরিবর্তন ছাড়াই এই সাইটটি নিয়ে যেতে পারবেন:

1. **Node.js (v20+) ইনস্টল ও প্রজেক্ট ক্লোন করুন:**
   ```bash
   git clone https://github.com/tawhudmdislanm8-svg/Zarqaan-.git
   cd Zarqaan-
   npm install
   ```
2. **`.env` ফাইল তৈরি করুন:**
   একই `DATABASE_URL` (Neon অথবা VPS-এর লোকাল PostgreSQL), JWT সিক্রেট ও Cloudinary কী বসিয়ে নিন।
3. **বিল্ড ও PM2 দিয়ে ব্যাকগ্রাউন্ডে রান করুন:**
   ```bash
   npm run build
   npm install -g pm2
   pm2 start npm --name "zarqaan" -- start
   pm2 save
   ```
4. **Nginx Reverse Proxy:**
   - HTTP ও HTTPS দুটো ক্ষেত্রেই লগইন কুকি সঠিকভাবে কাজ করবে (`isHttpsRequest` স্বয়ংক্রিয়ভাবে `x-forwarded-proto` ও প্রোটোকল ডিটেক্ট করে)।
   - Nginx-এ `proxy_set_header X-Forwarded-Proto $scheme;` এবং `client_max_body_size 15M;` সেট করে রাখলে ইমেজ আপলোড ও SSL পুরোপুরি কাজ করবে।
   - `/api/health` এন্ডপয়েন্ট দিয়ে সার্ভার ও ডাটাবেজ আপটাইম মনিটর করতে পারবেন।

