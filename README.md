# Antigravity Corp — AI Office Visualizer (Pixel 2D & 3D Studio)

Dashboard web lokal berkonsep **gedung kantor bertingkat 3 lantai** untuk memantau aktivitas, pembagian tim, dan interaksi antar-AI Antigravity secara visual—**0 token tambahan** (hanya membaca `transcript.jsonl` lokal secara *read-only*).

## Tema Tampilan
- **Pixel 2D (`?theme=pixel2d`, default):** Gaya 16-bit *architectural cutaway* 3 lantai lengkap dengan lift vertikal, pintu lift otomatis, papan nama atap, pohon taman, mobil bergerak di jalan raya, dan mode pencahayaan Siang/Malam.
- **3D Studio (`?theme=3d`):** Gedung 3 lantai Three.js dengan avatar humanoid artikulasi, lift kaca eksternal ber-pintu geser, uap kopi pantry, mobil bergerak di jalan depan, dan pencahayaan lampu meja hangat saat Malam.

## Tata Letak Gedung (3 Lantai)
- **Atap (Rooftop):** Papan nama `ANTIGRAVITY CORP HQ`, unit HVAC, antena, dan tanaman atap.
- **Lantai 3 (`Lt.3`):** `Divisi Engineering` (CTO · Raka), `Ruang CEO` (CEO · Budi + papan Org Chart), `Studio Desain` (Head of Design · Nadia).
- **Lantai 2 (`Lt.2`):** `Lab Riset` (Lead Research · Sari + slot subagent), `Studio Konten` (Creative Lead · Dimas), `Divisi Operasional` (COO · Ayu).
- **Lantai 1 (`Lt.1`):** `Pantry & Lounge` (bar kopi, sofa lobi, meja ping-pong) + pintu masuk ke halaman gedung.

## Menjalankan Server

```bash
python3 server.py --port 8765
```

Lalu buka di browser:
- **Lokal:** `http://127.0.0.1:8765`
- **Jaringan lokal / Tailscale:** `http://<IP-Perangkat>:8765`

## Fitur & Kontrol
- **Mode Visualisasi:**
  - `Live` — Stream *real-time* via SSE (`/api/events`) dari `transcript.jsonl` aktif.
  - `Replay Sesi` — Putar ulang kronologi interaksi sesi dengan kontrol **Pause/Lanjut**, kecepatan **1x/2x**, dan **Next**.
  - `Demo Kantor` — Simulasi aktivitas 8 karakter di 3 lantai dengan kontrol pemutaran yang sama.
- **Kamera & Navigasi Lantai:**
  - Preset `Iso`, `Depan`, `Lounge` serta tombol lompat lantai `Lt.1`, `Lt.2`, `Lt.3`, `Atap`.
  - Drag kiri untuk orbit/geser, scroll untuk zoom, drag kanan (atau Shift+drag) untuk pan di 3D.
- **Inspeksi Karakter:** Klik avatar di kanvas atau kartu di panel kanan untuk menyorot karakter, mengarahkan kamera ke lantainya, dan melihat detail role, model, serta aktivitas terakhirnya (`Esc` untuk menutup).
- **Endpoint Backend:** `GET /api/state?conv=<id|auto>`, `GET /api/events?conv=<id|auto>`, `GET /api/replay?conv=<id|auto>`.
