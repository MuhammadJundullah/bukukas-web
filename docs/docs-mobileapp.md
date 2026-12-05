# Dokumentasi API Mobile BukuKas

Dokumen ini merangkum endpoint HTTP yang digunakan oleh aplikasi mobile berdasarkan Route Handler dan konfigurasi autentikasi saat ini. Base URL adalah origin deployment, misalnya `https://bukukas.example.com`; saat pengembangan lokal gunakan `http://localhost:3000`. Semua endpoint menerima dan mengembalikan JSON, kecuali header autentikasi.

## Ringkasan endpoint

| Method | Endpoint | Login | Kegunaan |
| --- | --- | --- | --- |
| `POST` | `/api/auth/sign-in/username` | Tidak | Masuk dengan username dan kata sandi; ambil token sesi untuk perangkat. |
| `POST` | `/api/auth/sign-out` | Ya | Mencabut sesi/token perangkat saat ini. |
| `GET` | `/api/mobile/me` | Ya | Mengambil profil pencatat dan status kata sandi sementara. |
| `POST` | `/api/mobile/auth/change-password` | Ya | Mengganti kata sandi pencatat dan menandai proses penggantian awal selesai. |
| `GET` | `/api/mobile/transactions` | Ya | Mengambil transaksi milik pencatat dengan paginasi dan filter jenis. |
| `POST` | `/api/mobile/transactions` | Ya | Membuat transaksi pemasukan atau pengeluaran. |
| `PATCH` | `/api/mobile/transactions/{id}` | Ya | Mengubah sebagian transaksi milik pencatat dalam jendela edit lima menit. |

Endpoint sign-in/sign-out disediakan oleh Better Auth melalui handler `/api/auth/[...all]`. Daftar di atas hanya mencantumkan operasi autentikasi yang diperlukan alur mobile; handler Better Auth dapat melayani operasi lain yang tidak menjadi bagian API mobile terdokumentasi.

## Autentikasi dan isolasi data

Login memakai username (bukan email). Pada login berhasil, baca header respons `set-auth-token` dan simpan nilainya dalam secure storage perangkat. Sertakan token pada request terautentikasi:

```http
Authorization: Bearer <session-token>
```

Request JSON menggunakan `Content-Type: application/json`. API mobile transaksi hanya untuk user ber-role `TRANSACTOR` yang terhubung ke organisasi. Query transaksi membatasi data dengan `ownerId` pencatat yang sedang login sekaligus `organizationId`; klien tidak mengirim ID pemilik atau organisasi. Endpoint `/api/mobile/me` hanya mengizinkan role dan organisasi yang sama.

Jika login memakai cookie di lingkungan yang mendukungnya, kirim cookie sesi sesuai perilaku HTTP client. Untuk klien native, gunakan bearer token. Logout mengakhiri sesi saat ini. Simpan token hanya sampai logout atau sesi ditolak server.

## 1. Login

```http
POST /api/auth/sign-in/username
Content-Type: application/json
```

Request:

```json
{"username":"pencatat_01","password":"kata-sandi"}
```

Endpoint ini adalah plugin username Better Auth. Pada autentikasi berhasil, simpan header `set-auth-token` sebagai token bearer. Kredensial salah menghasilkan respons error dari Better Auth. Pendaftaran publik dinonaktifkan; akun pencatat disiapkan oleh admin organisasi.

## 2. Logout

```http
POST /api/auth/sign-out
Authorization: Bearer <session-token>
```

Panggil saat pengguna memilih keluar. Hapus token lokal setelah request logout diproses. Endpoint mengikuti bentuk respons Better Auth.

## 3. Profil mobile

```http
GET /api/mobile/me
Authorization: Bearer <session-token>
```

Respons berhasil (`200`):

```json
{
  "data": {
    "id": "user-id",
    "username": "pencatat_01",
    "name": "Nama Pencatat",
    "mustChangePassword": true,
    "organization": {"id": "organization-id", "name": "Koperasi Sejahtera"}
  }
}
```

`mustChangePassword: true` berarti akun masih menggunakan kata sandi sementara. Arahkan pengguna ke alur ganti kata sandi sebelum memakai fitur pencatatan. Profil tetap dapat diminta agar aplikasi dapat mengetahui status tersebut.

## 4. Ganti kata sandi

```http
POST /api/mobile/auth/change-password
Authorization: Bearer <session-token>
Content-Type: application/json
```

Request:

```json
{
  "currentPassword": "kata-sandi-sementara",
  "newPassword": "kata-sandi-baru-minimal-12-karakter"
}
```

Kata sandi baru harus sepanjang 12–128 karakter. Berhasil mengembalikan:

```json
{"data":{"passwordChanged":true}}
```

Server memverifikasi kata sandi saat ini, meminta Better Auth mencabut sesi lain, lalu menyetel `mustChangePassword` menjadi `false`. Respons tidak mengembalikan token baru; pertahankan token request yang masih aktif, dan jika ditolak setelah perubahan, lakukan login ulang.

## 5. Daftar transaksi

```http
GET /api/mobile/transactions?limit=50&page=1&type=INCOME
Authorization: Bearer <session-token>
```

Query opsional:

| Parameter | Default | Aturan |
| --- | --- | --- |
| `limit` | `50` | Bilangan bulat, dibatasi ke rentang 1–100. Nilai non-integer kembali ke default. |
| `page` | `1` | Bilangan bulat, dibatasi ke rentang 1–100. Nilai non-integer kembali ke default. |
| `type` | Semua | `INCOME` atau `EXPENSE`; nilai lain menghasilkan `400 BAD_REQUEST`. |

Urutan data terbaru berdasarkan waktu pembuatan lebih dahulu. Contoh respons:

```json
{
  "data": [
    {
      "id": "transaction-id",
      "type": "INCOME",
      "date": "2026-12-04",
      "purpose": "Iuran anggota",
      "amount": "285000",
      "source": "Kas operasional",
      "receiptUrl": null,
      "notes": null,
      "createdAt": "2026-12-04T10:15:00.000Z",
      "updatedAt": "2026-12-04T10:15:00.000Z",
      "canEditUntil": "2026-12-04T10:20:00.000Z"
    }
  ],
  "pagination": {"page": 1, "limit": 50, "total": 1, "pages": 1}
}
```

`amount` diserialisasi sebagai string desimal agar nilai uang tidak kehilangan presisi. `date` menggunakan tanggal `YYYY-MM-DD`; timestamp memakai ISO 8601 UTC. `canEditUntil` adalah waktu batas edit yang dihitung dari `createdAt` ditambah lima menit.

## 6. Buat transaksi

```http
POST /api/mobile/transactions
Authorization: Bearer <session-token>
Content-Type: application/json
```

Request:

```json
{
  "type": "EXPENSE",
  "date": "2026-12-04",
  "purpose": "Pembelian alat tulis",
  "amount": "285000",
  "source": "Kas operasional",
  "receiptUrl": "https://storage.example.com/bukti/struk.jpg",
  "notes": "Pembelian untuk kantor"
}
```

Field wajib:

| Field | Aturan |
| --- | --- |
| `type` | `INCOME` atau `EXPENSE`. |
| `date` | Tanggal valid dengan format `YYYY-MM-DD`. |
| `purpose` | Teks non-kosong, maksimal 300 karakter. |
| `amount` | String atau angka positif, maksimal 12 digit dan 2 angka desimal. |
| `source` | Nama sumber dana non-kosong, maksimal 100 karakter. |

`receiptUrl` opsional, berupa URL HTTPS valid maksimal 2048 karakter atau `null`. `notes` opsional, teks maksimal 1000 karakter atau `null`. Pengunggahan file tidak disediakan oleh endpoint ini: unggah bukti ke storage terlebih dahulu lalu kirim URL-nya. Server membuat atau mengaktifkan kembali sumber dana milik pencatat berdasarkan nama `source`.

Berhasil menghasilkan `201` dengan bentuk `{"data": <transaksi>}` seperti item pada respons daftar.

## 7. Edit transaksi

```http
PATCH /api/mobile/transactions/{id}
Authorization: Bearer <session-token>
Content-Type: application/json
```

Kirim satu atau lebih field yang berubah, memakai aturan validasi field saat membuat transaksi. Contoh:

```json
{"purpose":"Pembelian alat tulis dan kertas","amount":"300000"}
```

Server hanya mengedit transaksi milik user dan organisasinya. Edit ditolak ketika transaksi berumur lima menit atau lebih sejak dibuat (`409 EDIT_WINDOW_EXPIRED`). ID yang tidak ditemukan atau tidak dimiliki user menghasilkan `404 NOT_FOUND`. Berhasil mengembalikan `200` dengan transaksi terbaru di dalam `data`. Penghapusan transaksi tidak tersedia.

## Error dan penanganan klien

Error API mobile umumnya berbentuk:

```json
{"error":"KODE_ERROR","message":"Keterangan jika tersedia."}
```

| Status | Kode yang digunakan | Arti / tindakan |
| --- | --- | --- |
| `400` | `BAD_REQUEST` | Body atau parameter tidak valid; tampilkan validasi dan minta koreksi input. |
| `400` | `INVALID_PASSWORD` | Kata sandi saat ini salah. |
| `401` | `UNAUTHORIZED` | Token tidak ada atau sesi tidak valid; minta login ulang. |
| `403` | `FORBIDDEN` | Akun bukan pencatat atau tidak terhubung ke organisasi. |
| `403` | `PASSWORD_CHANGE_REQUIRED` | Kata sandi sementara belum diganti; arahkan ke ganti kata sandi. Diterapkan pada endpoint transaksi. |
| `404` | `NOT_FOUND` | Transaksi tidak ditemukan atau bukan milik pengguna. |
| `409` | `EDIT_WINDOW_EXPIRED` | Batas lima menit edit telah lewat. |

Format error autentikasi pada endpoint Better Auth login/logout mengikuti respons Better Auth dan dapat berbeda dari format error endpoint `/api/mobile/*`.

## Batas cakupan saat ini

- API mobile tidak menyediakan registrasi, upload bukti, hapus transaksi, atau endpoint untuk melihat transaksi pencatat lain.
- API transaksi mewajibkan akun `TRANSACTOR`; akun admin organisasi dan admin platform menggunakan halaman web.
- File route aplikasi lain (`/login`, `/admin`, `/platform`, dan lainnya) adalah halaman web atau Server Actions, bukan endpoint REST mobile.
- Dokumentasi ini mencerminkan implementasi di `app/api/mobile`, `app/api/auth/[...all]`, `lib/mobile-api.ts`, dan `lib/transactions.ts`.
