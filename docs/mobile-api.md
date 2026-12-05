# BukuKas Mobile API

Base URL adalah URL deployment BukuKas. Semua respons memakai JSON. API transaksi hanya menerima akun ber-role `TRANSACTOR`; akun organisasi dan platform ditolak.

## Login

```http
POST /api/auth/sign-in/username
Content-Type: application/json

{"username":"pencatat_01","password":"kata-sandi"}
```

Simpan nilai header respons `set-auth-token` dengan aman di secure storage perangkat. Untuk request selanjutnya kirim:

```http
Authorization: Bearer <session-token>
```

Logout dengan `POST /api/auth/sign-out` dan token yang sama. Tidak ada endpoint pendaftaran publik.

## Profil dan kata sandi awal

`GET /api/mobile/me` mengembalikan profil pencatat, nama organisasi, dan `mustChangePassword`. Jika nilainya `true`, endpoint transaksi akan mengembalikan `403 PASSWORD_CHANGE_REQUIRED`.

Ganti kata sandi sementara melalui:

```http
POST /api/mobile/auth/change-password
Authorization: Bearer <session-token>
Content-Type: application/json

{"currentPassword":"kata-sandi-sementara","newPassword":"kata-sandi-baru-minimal-12-karakter"}
```

Mengganti kata sandi akan mencabut sesi perangkat lain. Simpan token sesi yang masih aktif jika server tetap mengembalikannya; jika tidak, masuk kembali.

## Transaksi

`GET /api/mobile/transactions?limit=50&page=1&type=INCOME` mengembalikan transaksi milik akun yang sedang masuk. `type` opsional: `INCOME` atau `EXPENSE`; `limit` maksimal 100.

Buat transaksi dengan `POST /api/mobile/transactions`:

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

`receiptUrl` opsional dan harus berupa URL HTTPS. Foto diunggah ke layanan penyimpanan terlebih dahulu; API transaksi menyimpan URL-nya.

Edit dengan `PATCH /api/mobile/transactions/{id}`. Body berisi satu atau lebih field yang berubah, dengan format field yang sama seperti saat membuat transaksi. Server memeriksa pemilik dan organisasi, serta menolak edit setelah lima menit sejak transaksi dibuat (`409 EDIT_WINDOW_EXPIRED`). Akun lain tidak dapat membaca atau mengubah transaksi tersebut. Penghapusan transaksi tidak disediakan.

Error autentikasi menggunakan `401 UNAUTHORIZED`; role yang tidak diizinkan atau kata sandi awal yang belum diganti menggunakan `403`.
