import gradio as gr
import os
import json
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
from rank_bm25 import BM25Okapi
from groq import Groq
from huggingface_hub import hf_hub_download
import re

# ============================================================
# 🔧 CONFIGURATION
# ============================================================

# Groq API Key من Secrets
GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("⚠️ GROQ_API_KEY مش موجود في Secrets!")

groq_client = Groq(api_key=GROQ_API_KEY)

# ============================================================
# 📥 DOWNLOAD VECTORS FROM HUGGINGFACE
# ============================================================

print("🔄 جاري تحميل الـ vectors...")

try:
    vectors_path = hf_hub_download(
        repo_id="Emani97/egyptian-legal-rag",
        filename="vectors.npy",
        repo_type="space"
    )
    vectors = np.load(vectors_path)
    print(f"✅ تم تحميل {vectors.shape[0]} vectors بنجاح!")
except Exception as e:
    print(f"⚠️ فشل تحميل vectors: {e}")
    print("هنستخدم بيانات تجريبية...")
    vectors = np.random.randn(100, 1024).astype('float32')

# ============================================================
# 🔢 LOAD EMBEDDING MODEL
# ============================================================

print("🔄 جاري تحميل الـ embedding model...")
model = SentenceTransformer("intfloat/multilingual-e5-large")
print("✅ Embedding model جاهز!")

# ============================================================
# 🗄️ BUILD FAISS INDEX
# ============================================================

print("🔄 جاري بناء FAISS index...")
dimension = vectors.shape[1]
index = faiss.IndexFlatIP(dimension)
index.add(vectors.astype('float32'))
print(f"✅ FAISS index جاهز: {index.ntotal} documents")

# ============================================================
# 📚 LOAD LEGAL CORPUS
# ============================================================

print("🔄 جاري تحميل البيانات القانونية...")

try:
    from datasets import load_dataset
    dataset = load_dataset("dataflare/egypt-legal-corpus", split="train")

    def clean_text(text):
        text = text.strip()
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', '', text)
        return text

    cleaned_data = [clean_text(row['text']) for row in dataset]
    cleaned_data = [t for t in cleaned_data if len(t) > 50]

    print(f"✅ تم تحميل {len(cleaned_data)} قانون")
except Exception as e:
    print(f"⚠️ فشل تحميل Dataset: {e}")
    cleaned_data = ["قانون تجريبي رقم 1", "قانون تجريبي رقم 2"]

# ============================================================
# 🔍 BM25 SETUP
# ============================================================

print("🔄 جاري إعداد BM25...")
tokenized_corpus = [doc.split() for doc in cleaned_data]
bm25 = BM25Okapi(tokenized_corpus)
print("✅ BM25 جاهز!")

# ============================================================
# 🔎 HYBRID SEARCH FUNCTION
# ============================================================

def hybrid_search(query, top_k=5):
    query_vec = model.encode([query], normalize_embeddings=True)
    D, I = index.search(query_vec.astype('float32'), top_k)
    semantic_results = [(int(idx), float(score)) for idx, score in zip(I[0], D[0])]

    tokenized_query = query.split()
    bm25_scores = bm25.get_scores(tokenized_query)
    top_bm25_indices = np.argsort(bm25_scores)[::-1][:top_k]
    bm25_results = [(int(idx), float(bm25_scores[idx])) for idx in top_bm25_indices]

    combined = {}
    for idx, score in semantic_results:
        combined[idx] = combined.get(idx, 0) + score * 0.7
    for idx, score in bm25_results:
        combined[idx] = combined.get(idx, 0) + score * 0.3

    ranked = sorted(combined.items(), key=lambda x: x[1], reverse=True)[:top_k]

    results = []
    for idx, score in ranked:
        if 0 <= idx < len(cleaned_data):
            results.append({
                "text": cleaned_data[idx],
                "score": score,
                "index": idx
            })
    return results

# ============================================================
# 🤖 LLM ANSWER WITH HISTORY
# ============================================================

def answer_with_history(question, history):
    retrieved_docs = hybrid_search(question, top_k=3)

    if not retrieved_docs:
        return "⚠️ معذرة، لم أجد معلومات قانونية ذات صلة بسؤالك. من فضلك أعد صياغة السؤال."

    context = "\n\n".join([f"📄 المادة {i+1}:\n{doc['text'][:800]}"
                            for i, doc in enumerate(retrieved_docs)])

    messages = [
        {
            "role": "system",
            "content": """أنت **المستشار القانوني المصري الذكي** - نظام استشارات قانونية مدعوم بالذكاء الاصطناعي.

**مهمتك:**
- تقديم استشارات قانونية دقيقة بناءً على القوانين المصرية
- الإجابة بالعربية الفصحى مع استخدام أسلوب قانوني واضح
- الاستشهاد بالمواد القانونية عند الإجابة
- تنبيه المستخدم أن هذه استشارات أولية وليست رأياً قانونياً رسمياً

**قواعد الإجابة:**
1. استخدم فقط المعلومات من السياق المُقدّم
2. إذا لم تجد إجابة في السياق، قل ذلك بوضوح
3. اذكر رقم المادة أو القانون إن وُجد
4. كن واضحاً ومباشراً
5. قدم الإجراءات العملية إن أمكن"""
        }
    ]

    if history:
        for human_msg, ai_msg in history:
            messages.append({"role": "user", "content": human_msg})
            messages.append({"role": "assistant", "content": ai_msg})

    messages.append({
        "role": "user",
        "content": f"""**السؤال القانوني:**
{question}

**السياق القانوني ذو الصلة:**
{context}

من فضلك قدم استشارة قانونية دقيقة بناءً على السياق أعلاه."""
    })

    try:
        completion = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.3,
            max_tokens=1500,
            top_p=0.9
        )

        answer = completion.choices[0].message.content
        disclaimer = "\n\n---\n⚠️ **تنبيه هام:** هذه استشارة أولية وليست رأياً قانونياً رسمياً. يُنصح باستشارة محامٍ متخصص لحالتك."
        return answer + disclaimer

    except Exception as e:
        return f"⚠️ حدث خطأ في الاتصال بالنموذج: {str(e)}\nمن فضلك حاول مرة أخرى."

# ============================================================
# 💬 CHAT INTERFACE FUNCTION
# ============================================================

def legal_chat(question, history):
    if not question or not question.strip():
        return "⚠️ من فضلك اكتب سؤالك القانوني."

    if len(question.strip()) < 5:
        return "⚠️ السؤال قصير جداً. وضح سؤالك أكثر."

    try:
        return answer_with_history(question, history)
    except Exception as e:
        return f"⚠️ حدث خطأ: {str(e)}\nمن فضلك حاول مرة أخرى."

# ============================================================
# 🎨 GRADIO INTERFACE
# ============================================================

demo = gr.ChatInterface(
    fn=legal_chat,
    title="🏛️ المستشار القانوني المصري الذكي",
    description="""### نظام استشارات قانونية مصري مدعوم بالذكاء الاصطناعي

📚 مبني على **2,434+ قانون مصري** من قاعدة البيانات القانونية المصرية

🔍 يستخدم **Hybrid Search** (بحث دلالي + BM25) لاسترجاع أدق المواد القانونية

🤖 مدعوم بنموذج **Llama 3.3 70B** عبر Groq API

⚠️ **هذه استشارات أولية وليست رأياً قانونياً رسمياً**

---

**المطورة:** Eman Ali Hussein | **الجامعة:** Delta University""",

    examples=[
        "أنا موظف واتفصلت من الشغل من غير سبب، إيه حقوقي؟",
        "عايزة أرفع قضية نفقة على زوجي، إيه الإجراءات؟",
        "ما هي شروط الحضانة في مصر ومتى تنتهي؟",
        "ما هي عقوبة التحرش في القانون المصري؟",
        "إيه الفرق بين الطلاق والخلع والفسخ؟",
        "اشتريت شقة والبائع مش عايز ينهي العقد، إيه أعمل؟",
        "ما هي حقوقي كمستأجر إذا رفع المالك الإيجار بشكل مفاجئ؟",
        "هل يحق لي رفض العمل الإضافي بدون أجر؟"
    ],

    api_name="chat",

    retry_btn=None,
    undo_btn="⏮️ تراجع",
    clear_btn="🗑️ مسح المحادثة",
    submit_btn="📤 إرسال",

    textbox=gr.Textbox(
        placeholder="اكتب سؤالك القانوني هنا...",
        container=False,
        scale=7,
        rtl=True
    ),

    chatbot=gr.Chatbot(
        height=500,
        rtl=True,
    )
)

# ============================================================
# 🚀 LAUNCH
# ============================================================

if __name__ == "__main__":
    print("\n" + "="*60)
    print("🏛️  المستشار القانوني المصري الذكي")
    print("="*60)
    print(f"📊 إحصائيات النظام:")
    print(f"   📚 عدد القوانين: {len(cleaned_data)}")
    print(f"   🗄️  FAISS Vectors: {index.ntotal}")
    print(f"   🔍 Search Method: Hybrid (Semantic + BM25)")
    print(f"   🤖 LLM: Llama 3.3 70B (Groq)")
    print("="*60 + "\n")

    demo.queue()
    demo.launch()
