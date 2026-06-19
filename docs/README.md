# Documentation Guidelines

## Cara Mengambil Screenshot

### 1. Upload Data
1. Buka http://localhost:3000
2. Scroll ke halaman "Unggah Data"
3. Screenshot halaman upload dengan file sample

### 2. Dashboard BI
1. Upload file CSV/Excel
2. Scroll ke tab "Dashboard"
3. Screenshot keseluruhan dashboard yang menampilkan:
   - KPI Cards
   - Insight Panel
   - Alert Panel
   - Opportunities Panel
   - Risks Panel

### 3. Chatbot
1. Buka tab "AI Chat"
2. Ketik pertanyaan seperti "Total omzet berapa?"
3. Screenshot chat dengan jawaban AI

### 4. What-if Simulator
1. Buka tab "AI Chat"
2. Ketik pertanyaan simulasi seperti "Bagaimana jika harga naik 5%?"
3. Screenshot jawaban dengan simulasi

## Format Filename Screenshot

```
upload-data.png
dashboard.png
chatbot.png
what-if.png
```

## Cara Menyimpan Screenshot ke Repository

1. Simpan screenshot di folder:
   ```
   docs/screenshots/
   ```

2. Commit file baru:
   ```bash
   git add docs/screenshots/*.png
   git commit -m "Add screenshots"
   ```

---

## Catatan Penting

- Screenshot harus jelas dan tidak terlalu besar ukurannya (max 2MB).
- Gunakan format PNG untuk screenshot UI.
- Jangan include credential atau API key di screenshot.
