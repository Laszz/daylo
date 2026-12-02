# DayLo

Habit tracker personal bergaya modern-pixel — lokal, gratis, tanpa paywall.

## Ringkasan

Aplikasi habit tracker offline-first (data di SQLite lokal, tanpa akun/cloud).
Maksimal 20 habit, fokus konsistensi harian, bukan motivasi sesaat.

## Fitur

- Checklist harian: Ya/Tidak, Count, Measure
- Jadwal fleksibel: tiap hari, hari tertentu, target mingguan/bulanan, interval
- Streak + milestone celebration (hari 1, 3, 7, 14, 30, ...)
- Rest Day (maks 4/minggu) + notifikasi rest day jam 07:00 (bahasa HP)
- Pengingat habit dengan exact alarm & izin notifikasi
- Kategori bawaan + kategori custom (nama & ikon sendiri)
- Kalender + heatmap dan halaman statistik
- Tema light/dark + warna aksen, UI pixel 8-bit
- 2 bahasa (Indonesia/English), data privat di perangkat

## Tech Stack

Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router ·
expo-sqlite · expo-notifications · expo-localization ·
datetimepicker · expo-build-properties (APK arm64 ~15 MB)

## Screenshot

| Home                  | Tambah Habit                       | Statistik                    | Kalender                      | Pengaturan                     |
| --------------------- | ---------------------------------- | ---------------------------- | ----------------------------- | ------------------------------ |
| ![Home](ss/home.webp) | ![Tambah Habit](ss/new-habit.webp) | ![Statistik](ss/statis.webp) | ![Kalender](ss/kalender.webp) | ![Pengaturan](ss/setting.webp) |

## Cara Pakai

1. Install APK, selesaikan onboarding.
2. Tekan + untuk menambah habit (nama, ikon, warna, tipe, jadwal, reminder, kategori).
3. Centang habit di Home; streak bertambah saat semua habit terjadwal selesai.
4. Atur Rest Day di Pengaturan agar streak dibekukan di hari libur.
5. Pantau progres di Kalender dan Statistik.

## Download

APK Android (arm64): https://www.mediafire.com/file/aprhgjmqqw43d4h/DayLo.apk/file

## Menjalankan Proyek

Node 20+, Android device/emulator.

```bash
git clone https://github.com/Laszz/daylo.git
cd daylo
npm install
npx expo start
npx expo run:android   # development build (modul native notifikasi)
```

Perintah lain: `npm run lint` · `npm run typecheck` · `npm run check:streak`
Build APK: `npx eas-cli@latest build --platform android --profile preview`

## Lisensi

MIT © 2026 laszz
