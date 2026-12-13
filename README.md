# Antigravity Corp — 2D Pixel Art AI Office

Dashboard web lokal berkonsep **gedung kantor bertingkat 3 lantai (2D Pixel Art)** untuk memantau aktivitas, pembagian tim, dan interaksi antar-AI Antigravity secara visual—**0 token tambahan** (hanya membaca `transcript.jsonl` lokal secara *read-only*).

## 3 Opsi Style Pixel Art (Mockup & Live Switcher)
- **16-Bit Klasik (`?style=retro16`):** Gaya game manajemen klasik ala Kairosoft/SNES dengan outline piksel tegas, lantai kayu oak cerah, dan langit biru.
- **Cozy Pastel Loft (`?style=cozy`):** Nuansa butik kafe hangat dengan langit senja pastel, kayu walnut, untaian lampu gantung mini, dan tanaman hias ekstra.
- **Cyber Neon Corp (`?style=cyber`):** Markas AI futuristik bernuansa gelap dengan trim lantai neon cyan/ungu, monitor holografik, dan skyline malam.

Klik tombol **`3 Mockup`** (atau buka `/?view=mockups`) untuk membandingkan ketiganya berdampingan secara *live*.

## Tata Letak Gedung (3 Lantai)
- **Atap (Rooftop):** Papan nama `ANTIGRAVITY CORP HQ`, unit HVAC, antena, dan taman luar.
- **Lantai 3 (`Lt.3`):** `Divisi Engineering` (CTO · Raka), `Ruang CEO` (CEO · Budi + Org Chart), `Studio Desain` (Head of Design · Nadia).
- **Lantai 2 (`Lt.2`):** `Lab Riset` (Lead Research · Sari + slot subagent), `Studio Konten` (Creative Lead · Dimas), `Divisi Operasional` (COO · Ayu).
- **Lantai 1 (`Lt.1`):** `Pantry & Lounge` (bar kopi, sofa lobi, meja ping-pong) + lift vertikal ber-pintu otomatis.

## Menjalankan Server

```bash
python3 server.py --port 8765
```

Lalu buka di browser:
- **Dashboard 2D:** `http://127.0.0.1:8765`
- **Tampilan 3 Mockup:** `http://127.0.0.1:8765/?view=mockups`
- **Jaringan lokal / Tailscale:** `http://<IP-Perangkat>:8765`
