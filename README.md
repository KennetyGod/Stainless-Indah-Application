# STAINLESS INDAH - Internal Project Monitoring App

Aplikasi web & mobile responsive modern **STAINLESS INDAH - Internal Project Monitoring** yang dibangun khusus untuk CV Stainless Indah. Aplikasi ini digunakan oleh Owner untuk memantau progress pengerjaan proyek heavy metal & kaca dari tim lapangan secara realtime.

---

## 🛠️ Teknologi & Stack

* **Frontend Framework**: React 18 + Vite + TypeScript
* **Styling**: Tailwind CSS (Matte Dark Mode `#0A0A0A` & Color tokens)
* **Icons**: Lucide React Icons
* **Database & Cloud**: Firebase Firestore SDK v10 (Realtime Listener & Persistence Engine)
* **Notifications**: Firebase Cloud Messaging (FCM) & Web Browser Push Notification
* **Export Utilities**: XLSX (Excel Export `.xlsx`) & Formatted Printable PDF

---

## ✨ Fitur Utama

1. **Halaman Pilih Mode (Gateway Access)**:
   - **Mode Owner / Pemilik**: Proteksi PIN Default `000000`. Monitoring visual statistik, grafik progress total, notifikasi overdue, & pengiriman WhatsApp reminder.
   - **Mode Tim Konstruksi / Bengkel**: Akses langsung tanpa PIN untuk pekerja memperbarui persentase progress, tahapan, dan catatan dari lokasi site/bengkel.

2. **Owner Dashboard**:
   - **Ringkasan Statistik Realtime**: Otomatis menghitung 4 status: *Terlambat (Overdue)*, *Belum Selesai*, *Dalam Fabrikasi*, dan *Selesai*.
   - **Rata-Rata Total Progress Bar**: Indikator persentase penyelesaian proyek gabungan.
   - **Pencarian & Filter Realtime**: Live search berdasarkan nama proyek, nama klien, atau lokasi, serta filter status dan opsi sorting.
   - **Project List Cards**: Menampilkan progress bar visual warna gradasi, skala, status tag, detail penanggung jawab (PJ), dan tombol **Reminder WA** otomatis.
   - **Export Data**: Fitur download laporan Excel (`.xlsx`) dan cetak PDF.

3. **Pusat Notifikasi Owner**:
   - Alarm otomatis proyek yang melewati deadline (*Overdue*).
   - Alert proyek jatuh tempo mendekat (*H-3, H-2, H-1*).
   - Catatan terbaru yang dikirim oleh pekerja lapangan diurutkan secara kronologis.

4. **Update Progress Pekerja (Worker Mode)**:
   - Form interaktif dengan slider persentase progress (0%, 25%, 50%, 75%, 100%).
   - Selection 9 Tahapan Pengerjaan (*Survey*, *Pengukuran*, *Potong Material*, *Pengelasan*, *Grinding*, *Finishing*, *QC*, *Pemasangan*, *Selesai*).
   - Validasi progress tidak boleh berkurang.
   - Laporan langsung terupdate ke Dashboard Owner tanpa refresh.

5. **Penanggung Jawab Proyek (PJ) & Reminder WA**:
   - Setiap proyek menyimpan nama & nomor WhatsApp Penanggung Jawab (PJ) lapangan.
   - Tombol **Reminder WA** secara otomatis membuka WhatsApp Web/Mobile yang ditujukan langsung ke nomor PJ dengan draf template pesan formal.

---

## 🚀 Cara Menjalankan Aplikasi

### 1. Install Dependencies
```bash
npm install
```

### 2. Jalankan Mode Pengembang (Dev Server)
```bash
npm run dev
```
Akses melalui browser di `http://localhost:3000/` atau `http://localhost:3001/`.

### 3. Build Produksi
```bash
npm run build
```

---

## 📝 Lisensi

Internal Proprietary - **CV Stainless Indah** (All Rights Reserved).
