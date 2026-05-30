# Plan: Implementasi Persistent State dengan Jotai `atomWithStorage`

## Ringkasan
Pengguna meminta untuk memeriksa seluruh penggunaan `atom` dari Jotai di dalam aplikasi dan mempertimbangkan penggunaan `atomWithStorage` untuk data-data yang perlu dipertahankan (*persist*) antar-reload halaman (seperti preferensi pengguna dan sesi *desktop*). Berdasarkan eksplorasi basis kode, kita akan mengubah beberapa state utama agar bisa disimpan ke `localStorage`.

## Analisis State Saat Ini
Pencarian menyeluruh (*deep check*) pada seluruh basis kode menunjukkan bahwa `atom` dari Jotai hanya didefinisikan di dua file:
1. `src/os/desktopState.ts`: Mengelola state OS seperti wallpaper, daftar window yang terbuka (`instances`), window aktif, dan counter ID window.
2. `src/programs/calculator/CalculatorApp.tsx`: Mengelola state global spesifik aplikasi (`globalCalculatorCountAtom`).

Berdasarkan diskusi dan konfirmasi, kita akan menyimpan **semua** state ini (*Everything: Session + Preferences*) agar OS tetap persis sama seperti sebelum halaman di-reload.

## Perubahan yang Diusulkan

### 1. `src/os/desktopState.ts`
**Apa yang dilakukan:**
- Mengganti penggunaan `atom` biasa menjadi `atomWithStorage` dari `jotai/utils` untuk state yang bersifat fundamental.
- Menambahkan key khusus (contoh: `win10-wallpaper`, `win10-instances`) agar data tidak bentrok dengan state dari aplikasi lain di localStorage.

**Detail implementasi:**
- `wallpaperAtom` ➔ `atomWithStorage<string>('win10-wallpaper', 'default')`
- `instancesAtom` ➔ `atomWithStorage<ProgramInstance[]>('win10-instances', [])`
- `activeInstanceIdAtom` ➔ `atomWithStorage<string | null>('win10-active-instance', null)`
- `instanceCounterAtom` ➔ `atomWithStorage<number>('win10-instance-counter', 0)`

### 2. `src/programs/calculator/CalculatorApp.tsx`
**Apa yang dilakukan:**
- Mengubah state counter global kalkulator agar nilainya tidak reset saat browser di-refresh.

**Detail implementasi:**
- `globalCalculatorCountAtom` ➔ `atomWithStorage<number>('win10-calculator-global-count', 0)`

## Asumsi & Keputusan
- Modul `jotai/utils` sudah tersedia bawaan dari package `jotai` (tidak perlu install dependensi baru).
- Menyimpan instance state (`instancesAtom`) berarti menyimpan posisi window (`x`, `y`), ukuran (`width`, `height`), dan status minimize/maximize. Semua properti dari `ProgramInstance` adalah data serializable, sehingga sangat aman untuk disimpan ke `localStorage`.
- Aplikasi yang sudah tertutup tidak akan disave, hanya yang sedang aktif dalam array `instancesAtom`.

## Langkah Verifikasi
1. Buka beberapa window aplikasi (misal Notepad dan Explorer).
2. Geser posisi window dan ubah ukurannya.
3. Ubah wallpaper melalui aplikasi Settings.
4. Refresh browser (F5).
5. Pastikan semua window terbuka persis di posisi dan ukuran terakhirnya.
6. Pastikan wallpaper dan state global Calculator tetap tidak berubah.