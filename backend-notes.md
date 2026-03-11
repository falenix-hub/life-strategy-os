# Backend Notes

## Realita GitHub Pages
GitHub Pages hanya cocok untuk front-end statis. Tidak ada backend server-side native di sana.

## Arsitektur yang dipakai sekarang
- `data/life-strategy-os.json` = source of truth default
- `localStorage` = persistence lokal di browser
- export/import JSON = backup dan sinkron manual
- `docs/life-strategy-os-dashboard/` = publish-ready untuk GitHub Pages

## Backend-like layer yang sudah dibuat
- data dipisah dari UI
- state management ringan di `assets/app.js`
- import/export sebagai pseudo-backend persistence
- struktur `integrations` untuk reminder/bot/Evaa

## Next backend options
1. Local bridge (Python/Node lokal)
   - baca/tulis JSON
   - sinkron dengan bot Telegram
   - bisa push ke GitHub otomatis
2. Serverless backend
   - Supabase / Firebase / Appwrite
   - auth, sync multi-device, online persistence
3. GitHub API sync layer
   - simpan perubahan ke repo via workflow/API
   - cocok untuk versi semi-online

## Rekomendasi saat ini
Karena targetmu sekarang adalah cepat live gratis, stack terbaik adalah:
- GitHub Pages untuk front-end
- localStorage + JSON export/import untuk persistence
- backend sungguhan ditambahkan di fase berikutnya bila dibutuhkan
