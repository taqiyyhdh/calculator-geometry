# 🧮 Calculator Geometry

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white) ![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white) ![JavaScript](https://img.shields.io/badge/javascript-%23F7DF1E.svg?style=for-the-badge&logo=javascript&logoColor=black)

Kalkulator untuk menghitung luas & keliling bangun datar serta volume & luas permukaan bangun ruang, lengkap dengan rumus dan langkah pengerjaannya.

🌐 **Live Demo:** https://taqiyyhdh.github.io/calculator-geometry/

## 📸 Preview
<img width="853" height="472" alt="Preview Kalkulator Geometri" src="https://github.com/user-attachments/assets/4a52312f-9f78-42c2-ac13-4dd4ee11932b" />

## ✨ Fitur
- **Bangun datar** (luas & keliling): Persegi, Persegi Panjang, Segitiga, Lingkaran, Trapesium, Jajargenjang, Belah Ketupat, Layang-Layang
- **Bangun ruang** (volume & luas permukaan): Kubus, Balok, Tabung, Kerucut, Bola, Prisma Segitiga, Limas Segiempat
- Rumus dan langkah pengerjaan untuk setiap hasil
- Validasi input, misalnya menolak sisi yang tidak bisa membentuk segitiga
- Tombol **Salin Hasil** untuk menyalin ringkasan perhitungan

## 🚀 Menjalankan di Komputer
Butuh [Node.js](https://nodejs.org/).

```bash
npm install
npm run dev
```

`npm run dev` menjalankan Tailwind (mode watch) dan server Vite sekaligus. Browser terbuka otomatis dan halaman me-refresh sendiri setiap ada perubahan.

> **Sebelum push:** jalankan `npm run build`, lalu commit `assets/css/output.css`. GitHub Pages langsung memakai file ini tanpa proses build.

## 📁 Struktur Folder
```
index.html              # halaman utama
assets/css/input.css    # sumber Tailwind + tema warna
assets/css/output.css   # hasil build Tailwind (jangan diedit manual)
assets/js/script.js     # daftar bangun, rumus, dan logika kalkulator
```
