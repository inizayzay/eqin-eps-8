# Outro "From Idea To Impact" (Remotion + three.js)

Vertikal 1080x1920, 30 fps, 720 frame (24,0 dtk = audio 18,52 dtk + ekor hening ~5,5 dtk untuk shot penutup).

## Jalankan
    npm install
    npm run studio      # pratinjau interaktif
    npm run render      # hasil: out/outro.mp4

Render memakai WebGL. Di mesin tanpa GPU tambahkan: --gl=swangle (atau --gl=angle) dan --concurrency=1 bila RAM kecil.

## Struktur
- src/timeline.ts   waktu awal frasa/jeda audio, helper keyframe, pose karakter
- src/Character.tsx karakter voxel (visual locks dari gambar referensi)
- src/Scene.tsx     dunia 3D: ruang gelap, titik ide, bentuk, jaringan, pilar, panggung, kamera, cahaya
- src/Overlay.tsx   kartu penutup (nama event, tanggal, CTA, logo)
- public/           content.mp3 (audio asli), logo & badge (crop dari poster), font Poppins

## Catatan
- Audio dipakai apa adanya (<Audio src=content.mp3 />), tidak diubah.
- Tidak ada subtitle sesuai permintaan.
- Waktu adegan dikunci ke jeda terukur pada audio (lihat PH_START dan WARP di src/timeline.ts); isi ucapan tidak ditranskripsikan.
- Ganti audio: timpa public/content.mp3, lalu sesuaikan AUDIO_SEC, TOTAL_SEC, PH_START dan WARP di src/timeline.ts.
