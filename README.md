# CleanPoint

Web untuk melaporkan, memetakan, dan membersihkan titik sampah liar di sekitar kampus.

Alur utama: lapor, diverifikasi admin, tampil di peta, dibuatkan kegiatan, hasil before-after diperiksa, titik dinyatakan selesai.

## Jalankan di laptop

Butuh Node.js 20 atau lebih baru.

1. Buka terminal di folder ini, lalu jalankan `npm install`.
2. Salin `.env.example` menjadi `.env`. Isi `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (minimal 8 karakter). Yang lain boleh dibiarkan.
3. Jalankan `npm run dev`, lalu buka http://localhost:3000.

Database lokal dibuat otomatis di folder `.data`. Untuk mengulang dari kosong, matikan server lalu hapus folder itu.

## Online-kan dengan Vercel dan Neon

1. Upload folder ini ke repository GitHub. File `.env` dan `node_modules` tidak ikut karena sudah ada di `.gitignore`.
2. Di vercel.com, pilih **Add New > Project** dan impor repository-nya.
3. Buka tab **Storage** di project itu, buat database **Neon (Postgres)**, lalu hubungkan ke project. Pastikan variabel `DATABASE_URL` muncul di **Settings > Environment Variables**.
4. Di halaman yang sama, tambahkan `ADMIN_EMAIL`, `ADMIN_PASSWORD`, dan `SESSION_SECRET`. Untuk membuat `SESSION_SECRET`, jalankan:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
5. Pilih **Deployments > Redeploy**. Tabel dan akun admin dibuat otomatis saat web pertama kali dibuka.

Nama menu di Vercel bisa sedikit berbeda. GPS hanya berjalan di alamat `https://` atau `localhost`.

## Peran

| Peran | Bisa apa |
|---|---|
| Pengunjung (tanpa akun) | Melihat peta dan kegiatan, menghitung jarak, melapor, memantau laporannya lewat link |
| Pengguna | Semua hak pengunjung, ditambah riwayat dan edit laporan, mengirim kondisi, ikut kegiatan, mengirim hasil |
| Koordinator | Semua hak pengguna, ditambah membuat dan mengelola kegiatannya |
| Admin | Semuanya, termasuk verifikasi, pengguna, kategori, analitik, dan audit |

Relawan bukan peran terpisah: pengguna yang ikut kegiatan otomatis menjadi relawan. Peran koordinator dan admin hanya bisa diberikan admin.

## Struktur

| Folder | Isi |
|---|---|
| `pages/` | Halaman, satu file per alamat |
| `components/` | Bagian tampilan yang dipakai ulang, misalnya peta dan form |
| `server/api/` | REST API. `reports/index.post.ts` berarti `POST /api/reports` |
| `server/utils/schema.ts` | Semua tabel database |
| `server/utils/` | Login, validasi, database, dan fungsi bantu |
| `utils/labels.ts` | Nama status, tingkat keparahan, dan format tanggal |

## Perbedaan dari blueprint

- Melapor tidak perlu akun. Blueprint awalnya mewajibkan login.
- Backend memakai server bawaan Nuxt (Nitro), bukan Laravel. Tabel, status, aturan akses, dan alamat API tetap mengikuti blueprint.
- Foto disimpan di database supaya tidak perlu layanan penyimpanan tambahan. Untuk pemakaian besar, pindahkan ke S3 atau Cloudinary.
- Foto dikirim bersama laporan, jadi tidak ada endpoint `POST /api/reports/{id}/images`.
- Belum ada verifikasi email dan reset password.
- Pencarian area memakai pencarian alamat dan geser peta.

## Layanan luar

Peta dari OpenStreetMap, alamat dari Nominatim, rute dari OSRM milik FOSSGIS. Semuanya layanan publik gratis dengan batas pemakaian, cocok untuk demo dan komunitas kecil. Alamat rute bisa diganti lewat `OSRM_FOOT_URL` dan `OSRM_CAR_URL`, gambar peta lewat `NUXT_PUBLIC_TILE_URL`.
