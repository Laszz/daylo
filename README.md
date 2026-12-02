# DayLo

## Ringkasan

DayLo adalah aplikasi habit tracker offline dengan tampilan pixel art 8-bit yang dirancang untuk membantu pengguna membangun rutinitas dan menjaga konsistensi setiap hari.

Pengguna dapat membuat hingga 20 habit dengan jadwal dan target yang fleksibel, mulai dari checklist sederhana hingga pelacakan jumlah dan ukuran. DayLo juga menyediakan fitur streak, milestone, rest day, pengingat, kalender, serta statistik untuk memantau perkembangan kebiasaan.

Seluruh data disimpan secara lokal di perangkat, tanpa memerlukan akun atau koneksi internet.

## Fitur

- Checklist harian: Ya/Tidak, Count, Measure
- Jadwal fleksibel: tiap hari, hari tertentu, target mingguan/bulanan, interval
- Streak + milestone celebration (hari 1, 3, 7, 14, 30, ...)
- Rest Day (maks 4/minggu) + notifikasi rest day jam 07:00
- Pengingat habit dengan exact alarm & izin notifikasi
- Kategori bawaan + kategori custom (nama & ikon sendiri)
- Kalender + heatmap dan halaman statistik
- Tema light/dark + warna aksen, UI pixel 8-bit
- 2 bahasa (Indonesia/English)
- Maksimal Membuat Total Habit 20

## Tech Stack

Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router ·
expo-sqlite · expo-notifications · expo-localization ·
datetimepicker · expo-build-properties (APK arm64 ~15 MB)

## Screenshot

| Home                  | Tambah Habit                       | Statistik                    | Kalender                      | Pengaturan                     |
| --------------------- | ---------------------------------- | ---------------------------- | ----------------------------- | ------------------------------ |
| ![Home](ss/home.webp) | ![Tambah Habit](ss/new-habit.webp) | ![Statistik](ss/statis.webp) | ![Kalender](ss/kalender.webp) | ![Pengaturan](ss/setting.webp) |

## Cara Pakai

1. Download dan install APK DayLo.
2. Buka aplikasi dan tambahkan habit melalui tombol +.
3. Atur nama, ikon, warna, tipe pelacakan, jadwal, kategori, dan pengingat.
4. Catat progres habit melalui halaman Home.
5. Atur Rest Day melalui Pengaturan jika membutuhkan hari istirahat.
6. Pantau perkembangan melalui Kalender dan Statistik.

## Download

APK Android (arm64): https://www.mediafire.com/file/aprhgjmqqw43d4h/DayLo.apk/file

## Lisensi

MIT © 2026 laszz
