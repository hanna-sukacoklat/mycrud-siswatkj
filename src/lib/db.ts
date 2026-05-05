import fs from "fs";
import path from "path";

// Tipe data satu siswa
export type Siswa = {
  id: string;
  nama: string;
  kelas: string;
  absen: number;
  foto: string | null; // path relatif ke /public/uploads/...
  createdAt: string;
  updatedAt: string;
};

// Lokasi file database JSON
const DB_PATH = path.join(process.cwd(), "data", "siswa.json");

// Pastikan file database ada, kalau belum buat kosong
function ensureDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
}

// Baca semua data siswa
export function readSiswa(): Siswa[] {
  ensureDB();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as Siswa[];
}

// Tulis ulang semua data siswa
export function writeSiswa(data: Siswa[]): void {
  ensureDB();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}
