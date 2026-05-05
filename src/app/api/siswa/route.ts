import { NextRequest, NextResponse } from "next/server";
import { readSiswa, writeSiswa, Siswa } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// ─────────────────────────────────────────
// GET /api/siswa
// Ambil semua data siswa, diurutkan by nomor absen
// ─────────────────────────────────────────
export async function GET() {
  try {
    const siswa = readSiswa();
    const sorted = siswa.sort((a, b) => a.absen - b.absen);
    return NextResponse.json({ success: true, data: sorted });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// POST /api/siswa
// Tambah siswa baru
// Body (JSON): { nama, kelas, absen, foto? }
// ─────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nama, kelas, absen, foto } = body;

    // Validasi input wajib
    if (!nama || !kelas || !absen) {
      return NextResponse.json(
        { success: false, message: "Nama, kelas, dan absen wajib diisi" },
        { status: 400 }
      );
    }

    const siswaList = readSiswa();

    // Cek duplikat nomor absen di kelas yang sama
    const duplikat = siswaList.find(
      (s) => s.absen === Number(absen) && s.kelas === kelas
    );
    if (duplikat) {
      return NextResponse.json(
        {
          success: false,
          message: `Nomor absen ${absen} di kelas ${kelas} sudah ada`,
        },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const siswasBaru: Siswa = {
      id: uuidv4(),
      nama: nama.trim(),
      kelas: kelas.trim(),
      absen: Number(absen),
      foto: foto || null,
      createdAt: now,
      updatedAt: now,
    };

    siswaList.push(siswasBaru);
    writeSiswa(siswaList);

    return NextResponse.json(
      { success: true, data: siswasBaru },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Gagal menambah siswa" },
      { status: 500 }
    );
  }
}
