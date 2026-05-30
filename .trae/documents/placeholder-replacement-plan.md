# Rencana Penghapusan Placeholder & Pembuatan Aplikasi Mandiri

## 1. Ringkasan
Menghapus seluruh fitur *placeholder* (aplikasi yang belum berfungsi) dan menggantinya dengan implementasi nyata sesuai keputusan pengguna:
- Membuat aplikasi mandiri **Pictures** (Photo Viewer).
- Membuat aplikasi mandiri **Documents** (Word Processor / Rich Text Editor).
- Menghapus opsi **Store** dari OS.
- Menghapus menu **Settings** yang tidak fungsional.
- Membersihkan dan menghapus aplikasi *placeholder* bawaan.

## 2. Analisis Status Saat Ini
- `Desktop.tsx`: Terdapat pemanggilan `openApp('placeholder', 'Documents')`, `openApp('placeholder', 'Pictures')`, dan `openApp('placeholder', 'Store')`.
- `SettingsApp.tsx`: Terdapat daftar pengaturan *placeholder* ('Display', 'Sound', 'Notifications', 'Power & battery', 'Storage').
- `src/programs/placeholder`: Aplikasi *placeholder* statis ("Coming Soon") yang menjadi rujukan fitur-fitur di atas.

## 3. Perubahan yang Diusulkan

### A. Membuat Aplikasi Pictures (Photo Viewer)
- **File**: `src/programs/pictures/index.ts`, `src/programs/pictures/PicturesApp.tsx`
- **Tindakan**: 
  - Buat komponen `PicturesApp` menggunakan *Fluent UI*.
  - Tampilkan *grid* galeri gambar (menggunakan sumber gambar dari *Unsplash*).
  - Daftarkan `picturesManifest` ke `registry` di `src/programs/index.ts`.

### B. Membuat Aplikasi Documents (Rich Text Editor)
- **File**: `src/programs/documents/index.ts`, `src/programs/documents/DocumentsApp.tsx`
- **Tindakan**:
  - Buat komponen `DocumentsApp` menggunakan *Fluent UI*.
  - Desain *Toolbar* bergaya aplikasi perkantoran (pengolah kata) dengan tombol format teks (Bold, Italic, Align, dll) dan sediakan area teks/dokumen di bagian tengah.
  - Daftarkan `documentsManifest` ke `registry` di `src/programs/index.ts`.

### C. Menghapus Store dan Membersihkan Desktop
- **File**: `src/components/os/Desktop.tsx`
- **Tindakan**:
  - Hapus objek "Store" dari daftar `START_APPS`.
  - Ubah target `onClick` untuk "Documents" dan "Pictures" dari id `placeholder` menjadi id aplikasi barunya (`documents` dan `pictures`).
  - Lakukan hal yang sama untuk tombol navigasi *sidebar* (`os-start-nav-btn`) di Start Menu.

### D. Membersihkan Settings App
- **File**: `src/programs/settings/SettingsApp.tsx`
- **Tindakan**:
  - Hapus bagian UI *card* untuk pengaturan 'Display', 'Sound', 'Notifications', 'Power & battery', dan 'Storage'.
  - Sisakan hanya blok pengaturan "Personalization" (Wallpaper) yang sudah terbukti berfungsi nyata.

### E. Menghapus Aplikasi Placeholder
- **File**: `src/programs/placeholder/*`, `src/programs/index.ts`
- **Tindakan**:
  - Hapus import dan eksekusi registrasi `placeholderManifest` di `src/programs/index.ts`.
  - Hapus folder `src/programs/placeholder` beserta isinya menggunakan perintah CLI.

## 4. Asumsi & Keputusan
- Aplikasi Documents akan berupa UI pengolah kata sederhana untuk demo visual yang nyata (membedakannya dari Notepad yang hanya murni teks biasa).
- Aplikasi Pictures akan menampilkan gambar-gambar resolusi tinggi (dari Unsplash) dalam bentuk *masonry/grid* yang rapi.

## 5. Langkah Verifikasi
- Jalankan `bun run build` untuk memastikan tidak ada *error* kompilasi, tipe data, atau import yang rusak.
- Buka Start Menu: Pastikan "Store" sudah hilang.
- Klik "Documents" (di Start Menu & Sidebar): Pastikan aplikasi Documents mandiri terbuka.
- Klik "Pictures" (di Start Menu & Sidebar): Pastikan aplikasi galeri Pictures terbuka.
- Buka "Settings": Pastikan opsi *dummy* yang tidak berfungsi sudah dibersihkan.