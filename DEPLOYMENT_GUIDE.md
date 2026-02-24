# 🚀 CINE.AI Deployment Guide

## خيارات الـ Deployment

### الخيار 1: Vercel (Frontend) + Render (Backend) ⭐ **الأسهل والأسرع**

#### مميزات:
- ✅ مجاني تماماً
- ✅ سهل جداً
- ✅ Automatic deployments من GitHub
- ✅ SSL مجاني
- ✅ CDN عالمي سريع

---

## 📋 خطوات الـ Deployment

### المرحلة 1: تجهيز الكود للـ Deployment

#### 1. إنشاء ملف `.env.production` للـ Frontend

```bash
# في مجلد frontend
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

#### 2. تحديث `axios.js` للـ Frontend

نحتاج نعدل ملف `frontend/src/api/axios.js` عشان يستخدم الـ production URL:

```javascript
import axios from 'axios';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || `http://${window.location.hostname || 'localhost'}:8000`,
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
```

---

### المرحلة 2: Deploy الـ Backend على Render

#### الخطوات:

1. **روحي على** https://render.com وسجلي دخول بـ GitHub

2. **اضغطي "New +" → "Web Service"**

3. **اختاري الـ Repository** (CINE.AI)

4. **املي البيانات:**
   - **Name:** `cineai-backend`
   - **Region:** Frankfurt (أقرب ليكي)
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

5. **Environment Variables** (اضغطي Add Environment Variable):
   ```
   GROQ_API_KEY=your_groq_api_key_here
   SECRET_KEY=your_secret_key_here
   TMDB_API_KEY=your_tmdb_api_key_here
   DATABASE_URL=your_database_url_here
   ```
   
   **⚠️ مهم:** استخدمي الـ API keys الحقيقية من ملف `backend/.env` بتاعك!

6. **اختاري Free Plan** واضغطي **"Create Web Service"**

7. **انتظري** حوالي 5-10 دقائق للـ deployment

8. **احفظي الـ URL** اللي هيطلع (مثلاً: `https://cineai-backend.onrender.com`)

---

### المرحلة 3: Deploy الـ Frontend على Vercel

#### الخطوات:

1. **روحي على** https://vercel.com وسجلي دخول بـ GitHub

2. **اضغطي "Add New..." → "Project"**

3. **Import الـ Repository** (CINE.AI)

4. **Configure Project:**
   - **Framework Preset:** Create React App
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`

5. **Environment Variables:**
   ```
   REACT_APP_API_URL=https://cineai-backend.onrender.com
   ```

6. **اضغطي "Deploy"**

7. **انتظري** 2-3 دقائق

8. **الموقع جاهز!** 🎉

---

### المرحلة 4: تحديث CORS في الـ Backend

بعد ما الـ Frontend يكون deployed، لازم نحدث الـ CORS في الـ Backend:

**في ملف `backend/app/main.py`:**

```python
# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-vercel-app.vercel.app",  # حطي الـ URL بتاع Vercel هنا
        "https://cineai.vercel.app"  # لو عندك custom domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## الخيار 2: Railway (All-in-One) 🚂

### مميزات:
- ✅ Backend و Frontend في مكان واحد
- ✅ مجاني لحد $5 شهرياً
- ✅ Database مدمج

### الخطوات:

1. روحي على https://railway.app
2. سجلي دخول بـ GitHub
3. "New Project" → "Deploy from GitHub repo"
4. اختاري CINE.AI
5. Railway هيكتشف تلقائياً إن عندك Docker
6. هيعمل deploy تلقائي!

---

## الخيار 3: Docker + DigitalOcean/AWS 🐳

### للـ Production الكامل:

```bash
# Build and deploy using Docker Compose
docker-compose up --build -d
```

### على DigitalOcean:
1. إنشاء Droplet (Ubuntu)
2. تنصيب Docker و Docker Compose
3. Clone الـ repo
4. Run `docker-compose up -d`

---

## 🔒 أمان الـ Environment Variables

**⚠️ مهم جداً:**
- لا تحطي الـ API Keys في الكود
- استخدمي Environment Variables دايماً
- الـ `.env` file مش هيتحمل على GitHub (موجود في `.gitignore`)

---

## 📊 بعد الـ Deployment

### تأكدي من:
- ✅ الـ Backend شغال: `https://your-backend.onrender.com/docs`
- ✅ الـ Frontend شغال: `https://your-app.vercel.app`
- ✅ الـ API calls بتشتغل
- ✅ الـ Database متصل
- ✅ الـ CORS مظبوط

---

## 🆘 Troubleshooting

### لو الـ Backend مش شغال:
1. شيكي الـ Logs في Render
2. تأكدي من الـ Environment Variables
3. تأكدي من الـ `requirements.txt`

### لو الـ Frontend مش شغال:
1. شيكي الـ Build Logs في Vercel
2. تأكدي من الـ `REACT_APP_API_URL`
3. شيكي الـ CORS في الـ Backend

---

## 🎯 Custom Domain (اختياري)

### على Vercel:
1. Settings → Domains
2. Add Domain
3. اتبعي التعليمات

### على Render:
1. Settings → Custom Domain
2. Add Domain
3. Update DNS Records

---

## 💰 التكلفة

- **Vercel Free Plan:** مجاني تماماً
- **Render Free Plan:** مجاني (بس بيدخل في sleep mode بعد 15 دقيقة بدون استخدام)
- **Railway Free Plan:** $5 شهرياً مجاناً

---

## 📝 ملاحظات مهمة

1. **Render Free Tier** بيدخل في sleep بعد 15 دقيقة، فأول request هياخد شوية وقت
2. **Vercel** مش بيدعم Python، عشان كده Backend لازم يكون على Render أو Railway
3. **Database:** Supabase مجاني وممتاز للـ production

---

## ✅ Checklist قبل الـ Deployment

- [ ] الكود كله على GitHub
- [ ] الـ `.env` في `.gitignore`
- [ ] الـ `requirements.txt` محدث
- [ ] الـ `package.json` محدث
- [ ] الـ CORS مظبوط
- [ ] الـ Environment Variables جاهزة
- [ ] الـ Database URL صحيح

---

**جاهزة للـ deployment! 🚀**
