# BI Copilot AI

BI Copilot AI adalah aplikasi Business Intelligence berbasis AI yang membantu pengguna menganalisis data bisnis melalui upload file CSV/Excel, dashboard KPI, visualisasi insight, dan chatbot berbasis bahasa natural. Proyek ini dirancang agar pengguna non-teknis dapat bertanya langsung ke data bisnis tanpa harus menulis SQL, Python, atau rumus spreadsheet.

Aplikasi ini menggabungkan FastAPI, Next.js, Pandas, LangChain, LangGraph, LangSmith, dan LLM provider seperti Ollama/Groq untuk membangun sistem analisis bisnis yang interaktif dan berbasis data.

---

## Daftar Isi

- [Deskripsi Proyek](#deskripsi-proyek)
- [Screenshot](#screenshot)
- [Fitur Utama](#fitur-utama)
- [Alur Kerja Sistem](#alur-kerja-sistem)
- [Tech Stack](#tech-stack)
- [Peran LangChain, LangGraph, dan LangSmith](#peran-langchain-langgraph-dan-langsmith)
- [Struktur Folder](#struktur-folder)
- [Cara Menjalankan Program](#cara-menjalankan-program)
- [Environment Variable](#environment-variable)
- [Contoh Pertanyaan Chatbot](#contoh-pertanyaan-chatbot)
- [API Endpoint Utama](#api-endpoint-utama)
- [Testing](#testing)
- [Catatan Penting](#catatan-penting)

---

## Deskripsi Proyek

BI Copilot AI adalah sistem AI Business Intelligence yang memungkinkan pengguna:

1. Mengunggah data penjualan atau transaksi dalam format CSV/Excel.
2. Melihat ringkasan KPI seperti total omzet, jumlah transaksi, rata-rata transaksi, produk terlaris, kategori terbaik, dan lokasi terbaik.
3. Bertanya kepada chatbot AI menggunakan bahasa Indonesia natural.
4. Mendapatkan insight otomatis, rekomendasi bisnis, deteksi risiko, peluang, tren, prediksi, dan simulasi skenario bisnis.
5. Menggunakan AI Executive Advisor untuk membantu pengambilan keputusan bisnis berdasarkan data.

Tujuan utama proyek ini adalah mengubah data mentah menjadi jawaban bisnis yang mudah dipahami, terutama untuk UMKM, pemilik bisnis, manajer operasional, sales manager, dan pengguna non-teknis.

---

## Screenshot

> Catatan: simpan screenshot aplikasi pada folder `docs/screenshots/` agar gambar di bawah tampil di GitHub atau markdown viewer.

### 1. Halaman Upload Data

![Upload Data](docs/screenshots/upload-data.png)

Halaman ini digunakan untuk mengunggah dataset CSV atau Excel. Setelah file berhasil diupload, backend akan membaca data menggunakan Pandas dan menghitung KPI awal.

### 2. Dashboard Business Intelligence

![Dashboard BI](docs/screenshots/dashboard1.png)
![Dashboard BI](docs/screenshots/dashboard2.png)
![Dashboard BI](docs/screenshots/dashboard3.png)

Dashboard menampilkan KPI utama, insight, alert, risiko, peluang bisnis, tren, dan rekomendasi berbasis data.

### 3. Chatbot AI Business Assistant

![Chatbot AI](docs/screenshots/chatbot1.png)
![Chatbot AI](docs/screenshots/chatbot2.png)

Chatbot memungkinkan pengguna bertanya langsung ke data, misalnya total omzet, produk terlaris, risiko yang perlu diwaspadai, atau rekomendasi bisnis.

### 4. What-if Simulator

![What-if Simulator](docs/screenshots/what-if.png)

Fitur simulasi untuk melihat dampak skenario bisnis seperti kenaikan harga, kenaikan volume, penurunan pasar, atau efisiensi biaya.

---

## Fitur Utama

### Data Upload

- Upload file CSV.
- Upload file Excel `.xlsx` dan `.xls`.
- Validasi ukuran file.
- Validasi format file.
- Deteksi otomatis kolom penting seperti tanggal, produk, kategori, lokasi, qty, harga, dan total.

### Dashboard KPI

- Total omzet.
- Total transaksi.
- Rata-rata nilai transaksi.
- Produk terlaris.
- Kategori teratas.
- Lokasi atau cabang terbaik.
- Smart alerts.
- Risiko dan peluang bisnis.

### Chatbot AI

- Tanya jawab berbasis bahasa natural.
- Jawaban disesuaikan dengan data yang diupload.
- Mendukung pertanyaan KPI, produk, kategori, lokasi, tren, risiko, peluang, dan rekomendasi.
- Menggunakan session ID agar data antar user tidak tertukar.

### AI Executive Advisor

- Executive summary.
- Key insights.
- Business recommendations.
- Opportunity detection.
- Risk detection.
- Response validation agar jawaban tidak keluar dari konteks data.

### Analisis Lanjutan

- Trend analysis.
- Prediction sederhana.
- What-if analysis.
- Ask Why analysis.
- Weekly report.
- Smart alerts.
- Document RAG agent untuk konteks dokumen bisnis.

---

## Alur Kerja Sistem

```text
User Upload CSV/Excel
        |
        v
Frontend mengirim file ke Backend FastAPI
        |
        v
Backend membaca data dengan Pandas
        |
        v
ColumnDetector mendeteksi kolom penting
        |
        v
DataProcessor menghitung KPI awal
        |
        v
Data disimpan sementara berdasarkan session-id
        |
        v
Dashboard mengambil KPI, insight, alert, risiko, peluang
        |
        v
Chatbot menerima pertanyaan user
        |
        v
LangGraph menjalankan workflow multi-agent
        |
        v
Agent melakukan analisis, insight, rekomendasi, validasi
        |
        v
Jawaban dikirim kembali ke frontend
```

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS |
| Animasi UI | Framer Motion |
| Icon | Lucide React |
| Chart | Recharts |
| Backend | FastAPI, Uvicorn |
| Data Processing | Pandas, NumPy, DuckDB |
| AI Orchestration | LangChain, LangGraph |
| Observability | LangSmith |
| LLM Provider | Ollama atau Groq |
| Vector Store | ChromaDB |
| Session Store | SQLite |
| Validation | Pydantic |

---

## Peran LangChain, LangGraph, dan LangSmith

### 1. LangChain

LangChain digunakan sebagai framework penghubung antara aplikasi backend dengan LLM.

Di proyek ini LangChain digunakan untuk:

- Membuat prompt template untuk agent AI.
- Menghubungkan prompt dengan LLM provider seperti Ollama atau Groq.
- Menjalankan chain sederhana: prompt -> LLM -> output parser.
- Memproses response LLM menjadi text yang dapat digunakan oleh aplikasi.

Contoh penggunaan di project:

```python
chain = prompt | self.llm | StrOutputParser()
result = await chain.ainvoke({"query": query})
```

Library LangChain dipakai pada beberapa agent seperti:

- `intent_router.py`
- `insight_agent.py`
- `executive_advisor.py`
- `response_validator.py`
- `universal_query_handler.py`

Kegunaan utama LangChain dalam proyek ini adalah membuat integrasi LLM lebih rapi, modular, dan mudah diganti provider-nya.

---

### 2. LangGraph

LangGraph digunakan untuk mengatur workflow multi-agent. Berbeda dengan chain biasa yang berjalan linear sederhana, LangGraph memungkinkan beberapa agent dijalankan sebagai node dalam satu alur kerja yang lebih terstruktur.

Di proyek ini LangGraph digunakan pada file:

```text
backend/app/graph/workflow.py
```

Workflow utama terdiri dari beberapa node:

1. `intent_router`
   - Mengklasifikasikan maksud pertanyaan user.
   - Contoh intent: data query, trend analysis, comparison, insight request, recommendation.

2. `data_retrieval`
   - Mengambil metadata dan ringkasan data.
   - Mendeteksi kolom revenue, tanggal, produk, kategori, lokasi, dan quantity.

3. `analytics_agent`
   - Melakukan perhitungan berbasis Pandas.
   - Menghitung total omzet, produk teratas, kategori teratas, tren, transaksi, rata-rata transaksi, dan profit.

4. `insight_agent`
   - Menghasilkan insight berbasis hasil analisis.

5. `executive_advisor`
   - Membuat rekomendasi bisnis dan executive summary.

6. `response_validator`
   - Memvalidasi jawaban agar tetap sesuai data dan tidak spekulatif.

Alur LangGraph:

```text
Intent Router
     -> Data Retrieval
     -> Analytics Agent
     -> Insight Agent
     -> Executive Advisor
     -> Response Validator
     -> Final Answer
```

Kegunaan LangGraph dalam proyek ini:

- Membuat workflow agent lebih jelas.
- Memisahkan tanggung jawab tiap agent.
- Memudahkan debugging proses AI.
- Membuat sistem lebih mudah dikembangkan dengan agent baru.

---

### 3. LangSmith

LangSmith digunakan sebagai tools observability, tracing, dan debugging untuk workflow LangChain/LangGraph.

Di proyek ini LangSmith bersifat opsional dan dikontrol lewat environment variable.

Kegunaan LangSmith:

- Melacak prompt yang dikirim ke LLM.
- Melihat response LLM.
- Debug setiap step agent.
- Mengevaluasi kualitas jawaban AI.
- Membantu mendeteksi hallucination atau jawaban yang tidak sesuai data.

Konfigurasi LangSmith ada di:

```text
backend/app/core/config.py
```

Environment variable terkait:

```env
LANGCHAIN_TRACING_V2=false
LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
LANGCHAIN_API_KEY=
LANGCHAIN_PROJECT=bi-copilot-ai
```

Jika `LANGCHAIN_API_KEY` diisi, aplikasi akan mengaktifkan tracing LangSmith.

---

## Struktur Folder

```text
bi-copilot-ai/
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   ├── intent_router.py
│   │   │   ├── data_retrieval_agent.py
│   │   │   ├── analytics_agent.py
│   │   │   ├── insight_agent.py
│   │   │   ├── executive_advisor.py
│   │   │   ├── response_validator.py
│   │   │   ├── ask_why_agent.py
│   │   │   ├── opportunity_risk_agent.py
│   │   │   ├── trend_agent.py
│   │   │   ├── prediction_agent.py
│   │   │   ├── whatif_agent.py
│   │   │   ├── weekly_report_agent.py
│   │   │   └── alert_agent.py
│   │   ├── api/
│   │   ├── core/
│   │   ├── graph/
│   │   │   └── workflow.py
│   │   ├── models/
│   │   ├── services/
│   │   └── main.py
│   ├── data/
│   ├── tests/
│   ├── requirements.txt
│   └── requirements-dev.txt
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── FileUpload.tsx
│   │   ├── Dashboard.tsx
│   │   ├── ChatInterface.tsx
│   │   ├── KPICards.tsx
│   │   ├── InsightPanel.tsx
│   │   ├── AlertsPanel.tsx
│   │   ├── TrendChart.tsx
│   │   ├── OpportunitiesPanel.tsx
│   │   ├── RisksPanel.tsx
│   │   ├── WhatIfSimulator.tsx
│   │   └── WeeklyReportPanel.tsx
│   ├── package.json
│   └── tailwind.config.ts
│
├── dataset_penjualan_bulanan.csv
├── prd.md
├── README.md
└── package.json
```

---

## Cara Menjalankan Program

### Prasyarat

Pastikan sudah menginstall:

- Python 3.11 atau lebih baru.
- Node.js 18 atau lebih baru.
- npm.
- Ollama jika ingin memakai local LLM.
- Groq API key jika ingin memakai Groq.

---

### 1. Setup Backend

Masuk ke folder backend:

```bash
cd backend
```

Buat virtual environment:

```bash
python -m venv venv
```

Aktifkan virtual environment.

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Windows CMD:

```cmd
venv\Scripts\activate
```

Linux/Mac:

```bash
source venv/bin/activate
```

Install dependency:

```bash
pip install -r requirements.txt
```

Salin file environment:

```bash
copy .env.example .env
```

Jalankan backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend berjalan di:

```text
http://localhost:8000
```

Dokumentasi API FastAPI:

```text
http://localhost:8000/docs
```

---

### 2. Setup Frontend

Buka terminal baru, masuk ke folder frontend:

```bash
cd frontend
```

Install dependency:

```bash
npm install
```

Salin file environment:

```bash
copy .env.local.example .env.local
```

Pastikan isi `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Jalankan frontend:

```bash
npm run dev
```

Frontend berjalan di:

```text
http://localhost:3000
```

---

### 3. Menjalankan Ollama Lokal

Jika menggunakan Ollama:

```bash
ollama pull qwen2.5:7b
ollama serve
```

Pastikan `.env` backend berisi:

```env
LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
```

---

### 4. Menjalankan dengan Groq

Jika menggunakan Groq:

```env
LLM_PROVIDER=groq
GROQ_API_KEY=isi_api_key_anda
GROQ_MODEL=llama-3.3-70b-versatile
```

Setelah mengubah `.env`, restart backend.

---

## Environment Variable

### Backend `.env`

```env
PROJECT_NAME=BI Copilot AI
VERSION=2.0.0

LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b

GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile

FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

MAX_UPLOAD_SIZE=52428800
DATABASE_PATH=./data/sessions.db
CHROMADB_PATH=./chromadb_storage
UPLOAD_DIR=./data/uploads
LOG_DIR=./logs

LLM_TEMPERATURE=0.7
LLM_TOP_P=0.9
LLM_MAX_TOKENS=2048
LLM_TIMEOUT=120
LLM_MAX_RETRIES=3

LANGCHAIN_TRACING_V2=false
LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
LANGCHAIN_API_KEY=
LANGCHAIN_PROJECT=bi-copilot-ai
```

### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Contoh Pertanyaan Chatbot

Contoh pertanyaan yang dapat diajukan:

```text
Berapa total omzet?
Produk apa yang paling laris?
Kategori apa yang paling tinggi kontribusinya?
Kota atau cabang mana yang performanya terbaik?
Bagaimana kondisi bisnis saya?
Apa risiko yang perlu diwaspadai?
Apa peluang bisnis dari data ini?
Mengapa penjualan menurun?
Berikan rekomendasi bisnis berdasarkan data.
Bagaimana jika harga naik 5%?
Buatkan laporan mingguan.
```

---

## API Endpoint Utama

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Cek status backend |
| POST | `/api/upload` | Upload CSV/Excel |
| POST | `/api/chat` | Chat dengan data |
| GET | `/api/kpis` | Ambil KPI utama |
| GET | `/api/insights` | Ambil insight otomatis |
| GET | `/api/executive-summary` | Ambil executive summary |
| GET | `/api/opportunities` | Ambil peluang bisnis |
| GET | `/api/risks` | Ambil risiko bisnis |
| GET | `/api/alerts` | Ambil smart alerts |
| GET | `/api/trends` | Ambil analisis tren |
| GET | `/api/predictions` | Ambil prediksi sederhana |
| POST | `/api/whatif` | Simulasi what-if |
| POST | `/api/ask-why` | Analisis penyebab |
| GET | `/api/weekly-report` | Laporan mingguan |
| DELETE | `/api/clear` | Hapus data session |

Catatan: Sebagian besar endpoint membutuhkan header:

```http
session-id: <session-id>
```

Frontend sudah membuat dan menyimpan session ID secara otomatis di `localStorage` setelah upload data.

---

## Testing

### Backend Test

Masuk ke folder backend:

```bash
cd backend
```

Install dependency development:

```bash
pip install -r requirements-dev.txt
```

Jalankan test:

```bash
python run_tests.py
```

Atau langsung memakai pytest:

```bash
pytest
```

---

## Catatan Penting

1. Data yang diupload disimpan sementara di memory backend berdasarkan session ID.
2. Jika backend direstart, data upload perlu diupload ulang.
3. Untuk menjaga privasi, gunakan Ollama agar inferensi LLM berjalan lokal.
4. Jika menggunakan Groq, prompt dan konteks analisis dikirim ke layanan Groq.
5. Pastikan frontend selalu mengirim `session-id` agar dashboard dan chat membaca data yang benar.
6. File `.env` dan `.env.local` tidak boleh dibagikan secara publik karena dapat berisi credential.

---

## Status Fitur

| Fitur | Status |
|---|---|
| Upload CSV/Excel | Selesai |
| Dashboard KPI | Selesai |
| Chatbot BI | Selesai |
| Executive Summary | Selesai |
| Insight Otomatis | Selesai |
| Opportunity Detection | Selesai |
| Risk Detection | Selesai |
| Smart Alerts | Selesai |
| Ask Why | Selesai |
| What-if Analysis | Selesai |
| Weekly Report | Selesai |
| Prediction | Selesai |
| RAG Dokumen | Parsial |
| Database/API Connector | Belum selesai |

---
