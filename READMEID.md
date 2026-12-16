<p align="center">
  <img src="icons/icon128.png" alt="Ikon Askly" width="96" />
</p>

<h1 align="center">Askly</h1>

<p align="center">
  <strong>Pilih teks dan berinteraksi dengan AI dengan mulus.</strong>
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-4F46E5?logo=googlechrome" />
  <img alt="Versi" src="https://img.shields.io/badge/version-1.0.0-blue" />
  <img alt="Provider" src="https://img.shields.io/badge/AI%20providers-3-7C3AED" />
  <img alt="Lisensi" src="https://img.shields.io/badge/license-MIT-green" />
</p>

Askly (sebelumnya bernama **Contextual AI** di dalam aplikasi) adalah ekstensi Chrome yang memungkinkan kamu bertanya ke AI tentang teks apa pun yang dipilih di halaman web — tanpa copy/paste, tanpa pindah tab. Pilih teks, klik tombol ✦, lalu ngobrol dari panel yang bisa digeser. Riwayat tersimpan di dashboard full-page.

---

## Daftar Isi

- [Fitur](#fitur)
- [Instalasi](#instalasi)
- [Konfigurasi (API Key)](#konfigurasi-api-key)
- [Cara Pakai](#cara-pakai)
- [Pintasan Keyboard](#pintasan-keyboard)
- [Struktur Proyek](#struktur-proyek)
- [Tech Stack](#tech-stack)
- [Keterbatasan yang Diketahui](#keterbatasan-yang-diketahui)
- [Lisensi](#lisensi)

---

## Fitur

- **Selection bubble** — pilih teks apa pun di halaman mana pun, tombol ✦ akan muncul di bawah seleksi.
- **Panel AI yang bisa digeser** (380×450) dengan **context injection otomatis**: teks pilihan ikut terkirim bersama pertanyaanmu.
- **Quick actions** — `Explain`, `Summarize`, `Translate`, `Rewrite` sekali klik, plus chat bebas (`Ask anything...`).
- **Tiga provider AI** — Gemini (default), OpenRouter, dan Hugging Face; masing-masing punya API key dan model sendiri.
- **Dashboard full-page** — sidebar riwayat, chat per sesi dengan URL sumber, dan **Export / Import / Clear All** untuk datamu.
- **Tema Light & Dark** — dipakai bersama oleh panel, dashboard, dan settings, berubah langsung (live).
- **Render markdown** di balasan AI (bold, list, paragraf).
- **Penyimpanan lokal** — percakapan di IndexedDB, settings di `chrome.storage.local`.

---

## Instalasi

Askly belum tersedia di Chrome Web Store — pasang sebagai ekstensi unpacked:

```bash
git clone https://github.com/malvinjauhari/Askly.git
cd Askly
```

1. Buka `chrome://extensions` di Chrome.
2. Aktifkan **Developer mode** (pojok kanan atas).
3. Klik **Load unpacked** dan pilih folder `Askly`.
4. Ikon ✦ muncul di toolbar — klik untuk membuka **Settings**.

> Setelah mengambil update terbaru, tekan tombol reload (↻) di kartu ekstensi.

---

## Konfigurasi (API Key)

Askly membutuhkan API key dari satu provider AI. Buka **Settings** (ikon toolbar) dan isi minimal provider yang kamu pilih sebagai **Default Provider**.

| Provider | Model Default | Dapatkan API key di |
|---|---|---|
| **Gemini** (Recommended) | `gemini-2.5-flash` | https://aistudio.google.com/apikey |
| **OpenRouter** | `openrouter/free` | https://openrouter.ai/keys |
| **Hugging Face** | `meta-llama/Llama-3.2-3B-Instruct` | https://huggingface.co/settings/tokens |

Langkah-langkah:

1. Pilih **Theme** (`Light` / `Dark`) dan **Default Provider**.
2. Tempel **API Key** ke kartu provider yang sesuai (biarkan provider lain kosong).
3. Opsional: ganti **Model** — jika dibiarkan kosong, model default yang dipakai.
4. Klik **Save Configuration** — akan muncul `Settings saved successfully.`

> ⚠️ **Catatan keamanan:** API key disimpan dalam bentuk plaintext di `chrome.storage.local` hanya di mesin kamu. Jangan pernah commit key ke git, jangan pernah berbagi layar saat halaman Settings terbuka, dan segera cabut (revoke) key jika bocor.

---

## Cara Pakai

1. **Pilih teks** di halaman mana pun → tombol ✦ muncul di bawah seleksi.
2. **Klik tombol itu** → panel AI terbuka dengan cuplikan teks pilihan sebagai konteks.
3. Pilih **quick action** (`Explain`, `Summarize`, `Translate`, `Rewrite`) **atau** ketik pertanyaanmu sendiri lalu tekan `Enter`.
4. Klik **⇱** (`Open in New Tab`) untuk melanjutkan percakapan yang sama di dashboard tab baru.
5. Di dashboard, gunakan **Export** / **Import** / **Clear All** untuk mengelola riwayat.

---

## Pintasan Keyboard

| Aksi | Windows / Linux | macOS |
|---|---|---|
| Buka AI Panel untuk teks terpilih | `Ctrl+Shift+A` | `⌘ + Shift + A` |

> Catatan: pintasan sudah dideklarasikan di manifest tetapi listener-nya belum dipasang — lihat [Keterbatasan yang Diketahui](#keterbatasan-yang-diketahui).

---

## Struktur Proyek

```
Askly/
├── manifest.json           # Manifest MV3 (permissions, commands, icons)
├── background/
│   ├── background.js       # Service worker: routing pesan, membuka panel
│   ├── providers.js        # Adapter Gemini / OpenRouter / Hugging Face
│   └── storage.js          # Default settings + store percakapan IndexedDB
├── content/
│   ├── content.js          # Selection bubble + panel AI (Shadow DOM)
│   └── ui.css              # Style panel (web-accessible)
├── dashboard/
│   ├── dashboard.html      # Riwayat & chat full-page
│   ├── dashboard.js        # Daftar sesi, export/import/clear, panggilan API langsung
│   └── dashboard.css
├── options/
│   ├── options.html        # Halaman Settings (judul: AI Settings)
│   ├── options.js          # Muat/simpan settings
│   └── options.css
└── icons/                  # icon16.png, icon48.png, icon128.png
```

---

## Tech Stack

- **Chrome Extension Manifest V3** (service worker ES module)
- **Vanilla JavaScript** — tanpa framework, tanpa build step
- **Shadow DOM** untuk overlay yang bebas konflik
- **IndexedDB** untuk percakapan · **chrome.storage.local** untuk settings
- **CSS custom properties** untuk tema light/dark bersama

---

## Keterbatasan yang Diketahui

- **Pintasan keyboard** (`Ctrl+Shift+A`) sudah dideklarasikan di `manifest.json` tetapi listener `chrome.commands.onCommand` belum ada, sehingga belum berfungsi.
- Permission `contextMenus` sudah dideklarasikan tetapi menu klik kanan belum diimplementasikan.
- Belum ada listing Chrome Web Store — pasang lewat **Load unpacked**.
- Balasan belum di-stream; dukungan markdown hanya untuk bold/list/paragraf.
- API key disimpan tanpa enkripsi (hanya di mesin lokal).

---

## Lisensi

MIT. File lisensi belum ditambahkan ke repository.
