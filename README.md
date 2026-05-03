# 🏛️ المستشار القانوني المصري الذكي
## Egyptian Legal AI Assistant - Full Stack Project

### 📋 نظرة عامة

نظام استشارات قانونية مصري متكامل مدعوم بالذكاء الاصطناعي، يستخدم تقنية **RAG (Retrieval Augmented Generation)** لتقديم استشارات قانونية دقيقة بناءً على **2,434+ قانون مصري**.

**المطورة:** Eman Ali Hussein  
**الجامعة:** Delta University for Science and Technology

---

## 🏗️ معمارية المشروع

### Backend (Python + Gradio)
- **Framework:** Gradio ChatInterface
- **Vector Database:** FAISS
- **Embeddings:** intfloat/multilingual-e5-large
- **Search:** Hybrid (Semantic + BM25)
- **LLM:** Llama 3.3 70B (Groq API)
- **Dataset:** dataflare/egypt-legal-corpus
- **Deployment:** HuggingFace Spaces

### Frontend (Next.js + TypeScript)
- **Framework:** Next.js 16.2 (App Router)
- **UI Library:** shadcn/ui + Radix UI
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript
- **RTL Support:** Full Arabic support
- **Deployment:** Vercel / Netlify

---

## 📦 التثبيت والإعداد

### 1️⃣ Backend Setup (HuggingFace Spaces)

#### أ) إنشاء HuggingFace Space

1. اذهبي إلى https://huggingface.co/spaces
2. اضغطي **Create new Space**
3. اختاري:
   - **Space name:** egyptian-legal-rag
   - **SDK:** Gradio
   - **Hardware:** CPU Basic (Free)

#### ب) رفع الملفات

ارفعي الملفات التالية على الـ Space:

```
egyptian-legal-rag/
├── app.py                 # الكود الرئيسي
├── requirements.txt       # المكتبات المطلوبة
└── vectors.npy           # الـ vectors (اختياري)
```

#### ج) إضافة Secrets

في إعدادات الـ Space:
- Settings → Repository Secrets
- أضيفي: `GROQ_API_KEY` = `your_groq_api_key`

احصلي على Groq API Key من: https://console.groq.com/keys

#### د) رفع الـ vectors.npy (اختياري)

إذا كنتِ عاوزة ترفعي الـ vectors من Kaggle:

```bash
# من Kaggle notebook
from huggingface_hub import HfApi

api = HfApi()
api.upload_file(
    path_or_fileobj="/kaggle/working/vectors.npy",
    path_in_repo="vectors.npy",
    repo_id="Emani97/egyptian-legal-rag",
    repo_type="space",
    token="your_hf_token"
)
```

---

### 2️⃣ Frontend Setup (Next.js)

#### أ) تثبيت المكتبات

```bash
cd egyptian-legal-frontend
pnpm install
# أو
npm install
```

#### ب) إعداد Environment Variables

انسخي `.env.example` إلى `.env.local`:

```bash
cp .env.example .env.local
```

وعدّلي الـ URL حسب الـ Space بتاعك:

```env
NEXT_PUBLIC_HF_SPACE_URL=https://your-username-egyptian-legal-rag.hf.space
```

#### ج) تشغيل الـ Development Server

```bash
pnpm dev
# أو
npm run dev
```

افتحي المتصفح على: http://localhost:3000

---

## 🚀 Deployment

### Backend (HuggingFace Spaces)

الـ deployment تلقائي! بمجرد رفع `app.py` و `requirements.txt`، الـ Space هيشتغل تلقائياً.

**رابط الـ Space:**
```
https://emani97-egyptian-legal-rag.hf.space
```

### Frontend (Vercel)

#### طريقة 1: Deploy من GitHub

1. ارفعي الكود على GitHub
2. اذهبي إلى https://vercel.com
3. اضغطي **Import Project**
4. اختاري الـ repository
5. أضيفي Environment Variable:
   ```
   NEXT_PUBLIC_HF_SPACE_URL=https://emani97-egyptian-legal-rag.hf.space
   ```
6. اضغطي **Deploy**

#### طريقة 2: Deploy من CLI

```bash
# تثبيت Vercel CLI
npm install -g vercel

# Deploy
vercel

# Production
vercel --prod
```

---

## 🔧 الإعدادات المتقدمة

### تخصيص الـ System Prompt

في `app.py`، عدّلي الـ system prompt:

```python
"content": """أنت **المستشار القانوني المصري الذكي**...
# أضيفي التعليمات بتاعتك هنا
"""
```

### تخصيص الـ UI

في `app/page.tsx`، عدّلي:

```typescript
// الألوان
className="bg-blue-600"  // غيري اللون

// الأمثلة
const examples = [
  "السؤال الأول",
  "السؤال الثاني"
]
```

### إضافة Analytics

في `app/layout.tsx`:

```typescript
import { Analytics } from "@vercel/analytics/react"

export default function RootLayout({ children }) {
  return (
    <html lang="ar">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

---

## 📊 الأداء والمقاييس

### Backend Performance
- **Accuracy:** 100% (5-question eval set)
- **Avg Response Time:** ~3-5 seconds
- **Vector Dimensions:** 1024
- **Total Documents:** 2,434+

### Frontend Performance
- **First Contentful Paint:** < 1s
- **Time to Interactive:** < 2s
- **Lighthouse Score:** 95+

---

## 🛠️ استكشاف الأخطاء

### مشكلة: "GROQ_API_KEY not found"

**الحل:**
- تأكدي إن الـ Secret مضاف في HuggingFace Space
- اسم الـ Secret بالظبط: `GROQ_API_KEY`

### مشكلة: "Failed to fetch from HuggingFace"

**الحل:**
- تأكدي إن الـ Space شغال (مش Sleeping)
- تأكدي من الـ URL في `.env.local`
- جربي الـ Space مباشرة في المتصفح

### مشكلة: "Gradio API connection error"

**الحل:**
- تأكدي إن الـ `api_name="chat"` في `app.py`
- تأكدي إن الـ `demo.queue()` موجودة قبل `demo.launch()`

---

## 📁 هيكل المشروع

```
egyptian-legal-project/
│
├── backend/ (HuggingFace Space)
│   ├── app.py
│   ├── requirements.txt
│   └── vectors.npy
│
├── frontend/ (Next.js)
│   ├── app/
│   │   ├── page.tsx           # الصفحة الرئيسية
│   │   ├── layout.tsx         # Layout
│   │   ├── globals.css        # Styles
│   │   └── api/
│   │       └── chat/
│   │           └── route.ts   # API Route
│   ├── components/
│   │   └── ui/                # shadcn components
│   ├── lib/
│   │   └── utils.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.local
│
└── docs/
    └── README.md
```

---

## 🎯 الخطوات القادمة (Future Enhancements)

- [ ] إضافة User Authentication
- [ ] حفظ تاريخ المحادثات
- [ ] Multi-language Support (English)
- [ ] Voice Input/Output
- [ ] PDF Export للاستشارات
- [ ] Admin Dashboard للـ Analytics
- [ ] Fine-tuning على قضايا مصرية فعلية
- [ ] Mobile App (React Native)

---

## 📝 الترخيص والاستخدام

هذا المشروع مُطور لأغراض تعليمية وبحثية.

**⚠️ تنبيه قانوني:**
- هذا النظام يقدم استشارات أولية فقط
- **ليس بديلاً** عن استشارة محامٍ متخصص
- لا يُعتبر رأياً قانونياً رسمياً
- المطورة غير مسؤولة عن أي قرارات تُتخذ بناءً على الاستشارات

---

## 🤝 المساهمة

للمساهمة في المشروع:
1. Fork الـ repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📧 التواصل

**المطورة:** Eman Ali Hussein  
**الجامعة:** Delta University for Science and Technology  
**HuggingFace:** [@Emani97](https://huggingface.co/Emani97)

---

## 🙏 شكر وتقدير

- **Anthropic** - Claude AI Assistant
- **Groq** - Llama 3.3 70B API
- **HuggingFace** - Dataset & Hosting
- **Sentence Transformers** - Embeddings
- **FAISS** - Vector Search
- **Gradio** - Backend Interface
- **Vercel** - Frontend Hosting
- **shadcn/ui** - UI Components

---

Made with ❤️ by Eman Ali Hussein
