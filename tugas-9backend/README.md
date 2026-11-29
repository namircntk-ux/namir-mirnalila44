# API Inventaris Hono

Backend ini menyediakan API inventaris laboratorium menggunakan Hono.js di
Cloudflare Workers. Data contoh disimpan di memori dan akan kembali ke kondisi
awal saat worker dimulai ulang.

## Menjalankan

```sh
npm run dev
```

Server lokal Wrangler biasanya tersedia di `http://localhost:8787`.

## Endpoint

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/` | Menampilkan dashboard inventaris |
| GET | `/api/inventaris` | Mengambil semua barang |
| GET | `/api/inventaris/:id` | Mengambil detail barang |
| POST | `/api/inventaris` | Menambahkan barang |

Body `POST` harus berupa JSON dengan `nama` berupa string dan `jumlah` berupa
bilangan bulat non-negatif.

Buka `http://localhost:8787/` untuk melihat dashboard. Halaman tersebut
memuat data inventaris dan menyediakan form untuk menambahkan barang.

Gunakan file [`requests.http`](./requests.http) untuk menguji endpoint melalui
ekstensi REST Client di VS Code.
