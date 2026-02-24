# 🚀 خطوات الـ Deployment السريعة

## الطريقة الأسهل: Vercel + Render (مجاني 100%)

### ⏱️ الوقت المتوقع: 15-20 دقيقة

---

## 📋 الخطوة 1: رفع الكود على GitHub

```bash
# في مجلد CINE.AI
git add .
git commit -m "Ready for deployment"
git push origin main
```

**لو مفيش GitHub repo:**
```bash
# إنشاء repo جديد على GitHub أولاً من الموقع
# ثم:
git remote add origin https://github.com/YOUR_USERNAME/CINE.AI.git
git branch -M main
git push -u origin main
```

---

## 🔧 الخطوة 2: Deploy الـ Backend على Render

### 2.1 إنشاء حساب
1. روحي على: https://render.com
2. اضغطي **"Get Started for Free"**
3. سجلي دخول بـ **GitHub**

### 2.2 إنشاء Web Service
1. اضغطي **"New +"** → **"Web Service"**
2. اختاري **"Build and deploy from a Git repository"**
3. اضغطي **"Next"**
4. اختاري الـ repo: **CINE.AI**
5. اضغطي **"Connect"**

### 2.3 ضبط الإعدادات
املي البيانات دي بالظبط:

| الحقل | القيمة |
|------|--------|
| **Name** | `cineai-backend` |
| **Region** | `Frankfurt (EU Central)` |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

### 2.4 إضافة Environment Variables
اضغطي **"Add Environment Variable"** وحطي دول:

```
GROQ_API_KEY=your_groq_api_key_here
SECRET_KEY=your_secret_key_here
TMDB_API_KEY=your_tmdb_api_key_here
DATABASE_URL=your_database_url_here
```

**⚠️ مهم:** استخدمي الـ API keys الحقيقية من ملف `backend/.env` بتاعك!

### 2.5 Deploy!
1. اختاري **"Free"** plan
2. اضغطي **"Create Web Service"**
3. انتظري 5-10 دقائق
4. **احفظي الـ URL** (مثلاً: `https://cineai-backend.onrender.com`)

✅ **Backend جاهز!**

---

## 🎨 الخطوة 3: Deploy الـ Frontend على Vercel

### 3.1 إنشاء حساب
1. روحي على: https://vercel.com
2. اضغطي **"Sign Up"**
3. سجلي دخول بـ **GitHub**

### 3.2 Import Project
1. اضغطي **"Add New..."** → **"Project"**
2. اختاري **CINE.AI** من القائمة
3. اضغطي **"Import"**

### 3.3 ضبط الإعدادات
| الحقل | القيمة |
|------|--------|
| **Framework Preset** | `Create React App` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `build` |

### 3.4 إضافة Environment Variable
في قسم **"Environment Variables"**:

```
REACT_APP_API_URL=https://cineai-backend.onrender.com
```

**⚠️ مهم:** حطي الـ URL اللي حفظتيه من Render (الخطوة 2.5)

### 3.5 Deploy!
1. اضغطي **"Deploy"**
2. انتظري 2-3 دقائق
3. **الموقع جاهز!** 🎉

✅ **Frontend جاهز!**

---

## 🔄 الخطوة 4: تحديث CORS في الـ Backend

### 4.1 نسخ الـ Vercel URL
بعد ما الـ deployment يخلص، هتلاقي URL زي:
```
https://cine-ai-xyz123.vercel.app
```

### 4.2 تحديث الكود
في ملف `backend/app/main.py`، لاقي السطر ده:

```python
allow_origins=["*"], # Allow all for development
```

وغيريه لـ:

```python
allow_origins=[
    "http://localhost:3000",
    "https://cine-ai-xyz123.vercel.app",  # حطي الـ URL بتاعك هنا
],
```

### 4.3 Push التحديث
```bash
git add backend/app/main.py
git commit -m "Update CORS for production"
git push origin main
```

Render هيعمل **auto-deploy** تلقائياً! ⚡

---

## ✅ الخطوة 5: اختبار الموقع

### افتحي الـ Vercel URL وجربي:
- [ ] الصفحة الرئيسية بتفتح
- [ ] الأفلام بتظهر
- [ ] التسجيل والدخول شغال
- [ ] الـ Chat بيشتغل
- [ ] تغيير اللغة شغال

---

## 🎉 مبروك!

الموقع بتاعك دلوقتي **live** على الإنترنت! 🌍

**محتاجة مساعدة؟ أنا هنا! 😊**
