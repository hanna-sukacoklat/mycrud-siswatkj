# Absensi Siswa - Next.js API

Aplikasi absensi siswa berbasis Next.js 14 (App Router) dengan REST API siap pakai.

---

## Cara Install & Jalankan

```bash
# 1. Masuk ke folder project
cd absensi-app

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Buka di browser
# http://localhost:3000
```

---

## Struktur Folder

```
absensi-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── siswa/
│   │   │       ├── route.ts          ← GET semua / POST tambah
│   │   │       ├── [id]/
│   │   │       │   └── route.ts      ← GET, PUT, DELETE by ID
│   │   │       └── upload/
│   │   │           └── route.ts      ← POST upload foto
│   │   ├── layout.tsx
│   │   └── page.tsx                  ← Contoh UI (bisa diganti FE kamu)
│   └── lib/
│       └── db.ts                     ← Helper baca/tulis JSON database
├── data/
│   └── siswa.json                    ← Database (auto dibuat)
├── public/
│   └── uploads/                      ← Foto siswa tersimpan di sini
└── package.json
```

---

## Dokumentasi API

Base URL: `http://localhost:3000`

### 1. GET semua siswa
```
GET /api/siswa
```
Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nama": "Budi Santoso",
      "kelas": "X-A",
      "absen": 1,
      "foto": "/uploads/xxx.jpg",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### 2. GET satu siswa
```
GET /api/siswa/:id
```

---

### 3. POST tambah siswa
```
POST /api/siswa
Content-Type: application/json

{
  "nama": "Budi Santoso",   ← wajib
  "kelas": "X-A",           ← wajib
  "absen": 1,               ← wajib
  "foto": "/uploads/xxx.jpg" ← opsional (dari endpoint upload)
}
```
Response 201:
```json
{ "success": true, "data": { ...siswa baru } }
```
Response 409 (duplikat absen di kelas yang sama):
```json
{ "success": false, "message": "Nomor absen 1 di kelas X-A sudah ada" }
```

---

### 4. PUT edit siswa
```
PUT /api/siswa/:id
Content-Type: application/json

{
  "nama": "Nama Baru",     ← semua field opsional
  "kelas": "XI-B",
  "absen": 5,
  "foto": null             ← kirim null untuk hapus foto
}
```

---

### 5. DELETE hapus siswa
```
DELETE /api/siswa/:id
```
Foto di disk ikut terhapus otomatis.

---

### 6. POST upload foto
```
POST /api/siswa/upload
Content-Type: multipart/form-data

foto: [file gambar]
```
Response:
```json
{ "success": true, "url": "/uploads/uuid.jpg" }
```
Simpan `url` ini lalu kirim ke POST/PUT siswa sebagai field `foto`.

---

## Alur Upload Foto (dari FE)

```javascript
// 1. Upload foto dulu
const fd = new FormData();
fd.append("foto", fileInput.files[0]);
const upRes = await fetch("/api/siswa/upload", { method: "POST", body: fd });
const { url } = await upRes.json(); // "/uploads/xxx.jpg"

// 2. Pakai url-nya waktu tambah/edit siswa
await fetch("/api/siswa", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nama: "Budi", kelas: "X-A", absen: 1, foto: url }),
});
```

---

## Menghubungkan ke FE Terpisah (misal React/Vue lain)

Kalau FE kamu di port berbeda (misal 5173), tambahkan CORS di `next.config.js`:

```js
const nextConfig = {
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "http://localhost:5173" },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,DELETE" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
    ];
  },
};
module.exports = nextConfig;
```
