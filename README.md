# MMS Pocket Tools

Web app mobile untuk tim Marketing MMS Resources: acuan HBA/HMA, kalkulator (Base Price, HPB, HPM Nikel), Index Comparison, Spek Produk, dan Sentimen Pasar. Tampilan berbahasa Inggris dengan tema "glass".

Stack: HTML + CSS + JavaScript murni (ES modules, tanpa framework, tanpa build step). Desain: Figma "MMS Pocket Tools v2".

## Menjalankan di laptop
1. Buka folder ini di VS Code.
2. Klik **Go Live** (Live Server) di status bar. Jangan buka `index.html` dengan double-click, karena data JSON tidak bisa dimuat dari `file://`.

Versi tim berjalan sebagai artifact Claude dan membaca data dari database artifact (koleksi `ref`). Versi lokal ini membaca `data/data.json` dan `data/rates.json`.

## Struktur
```
index.html            Kerangka app + bottom navigation (tema glass aktif lewat <body class="glass">)
css/app.css           Design tokens & semua style (warna, font, kartu, input)
css/theme-glass.css   Lapisan tema glass di atas app.css
js/app.js             Router (#/, #/kalkulator, #/indeks, #/sentimen, ...)
js/ui.js              Helper: ikon, format angka & tanggal, header, field
js/data.js            Memuat data: database artifact bila ada, jika tidak data/*.json
js/pages/*.js         Satu file per halaman
js/calc/*.js          Rumus murni (tanpa tampilan), mudah diuji
js/calc/incoterm.js   Aturan incoterm: ekuivalen FOB MV & pengurang royalti (satu sumber)
data/data.json        Snapshot database artifact (HBA, HMA, indeks, riwayat indeks, sentimen), 2026-11-08
data/rates.json       Kurs JISDOR (snapshot database artifact)
scripts/              Script Node (unduh ikon dari Figma)
assets/icons/         Ikon SVG
legacy/               Kalkulator lama (referensi rumus HPB, royalti, base price)
_backup-2026-11-11/   Salinan file lokal versi 22 Okt sebelum sinkronisasi (aman dihapus bila tidak diperlukan)
```

## Catatan sinkronisasi (11 Nov 2026)
Kode di `js/` dan `css/` direkonstruksi dari versi artifact terbaru, karena sumber modular versi artifact tidak tersimpan di folder ini. Hasilnya diuji identik dengan artifact: sembilan halaman menghasilkan HTML yang sama, dan uji interaktif HPB memberi hasil yang sama. Komentar kode asli tidak ikut terbawa, dan versi lama dengan komentar ada di `_backup-2026-11-11/`.

Isi data di `data/` hanya snapshot. Angka acuan terbaru ada di database artifact.

## Status
- [x] Kerangka app, navigasi, design tokens, tema glass
- [x] Beranda (HBA, HMA, konverter USD/IDR)
- [x] Menu Kalkulator
- [x] Base Price + Ekuivalen FOB MV (FOB MV, FOB B, FAS, CIF MV, CIF B)
- [x] HPB Batubara + royalti, pengurang royalti per incoterm, Adj Price lewat nilai atau formula (Single / Blended 2, diprorata ke GCV aktual), selisih Adj vs HPB, royalty dua skenario
- [x] HPM Nikel (Kepmen 363/2026)
- [x] Index Comparison
- [x] Sentimen Pasar
- [ ] Spek Produk (menunggu data spesifikasi produk)
- [ ] Script update-data.js (Excel → JSON + JISDOR)
- [ ] Uji angka vs Excel, deploy GitHub Pages
