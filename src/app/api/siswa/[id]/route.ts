import { NextRequest, NextResponse } from "next/server";
import { readSiswa, writeSiswa } from "@/lib/db";
import fs from "fs";
import path from "path";

type Params = { params: { id: string } };

// ─────────────────────────────────────────
// GET /api/siswa/[id]
// Ambil satu siswa berdasarkan ID
// ─────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const siswaList = readSiswa();
    const siswa = siswaList.find((s) => s.id === params.id);

    if (!siswa) {
      return NextResponse.json(
        { success: false, message: "Siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: siswa });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// PUT /api/siswa/[id]
// Edit data siswa
// Body (JSON): { nama?, kelas?, absen?, foto? }
// ─────────────────────────────────────────
export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const body = await req.json();
    const { nama, kelas, absen, foto } = body;

    const siswaList = readSiswa();
    const idx = siswaList.findIndex((s) => s.id === params.id);

    if (idx === -1) {
      return NextResponse.json(
        { success: false, message: "Siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    // Cek duplikat absen di kelas yang sama (kecuali diri sendiri)
    if (absen || kelas) {
      const targetAbsen = absen ?? siswaList[idx].absen;
      const targetKelas = kelas ?? siswaList[idx].kelas;
      const duplikat = siswaList.find(
        (s) =>
          s.id !== params.id &&
          s.absen === Number(targetAbsen) &&
          s.kelas === targetKelas
      );
      if (duplikat) {
        return NextResponse.json(
          {
            success: false,
            message: `Nomor absen ${targetAbsen} di kelas ${targetKelas} sudah ada`,
          },
          { status: 409 }
        );
      }
    }

    // Update field yang dikirim saja
    const updated = {
      ...siswaList[idx],
      ...(nama !== undefined && { nama: nama.trim() }),
      ...(kelas !== undefined && { kelas: kelas.trim() }),
      ...(absen !== undefined && { absen: Number(absen) }),
      ...(foto !== undefined && { foto: foto }), // null = hapus foto
      updatedAt: new Date().toISOString(),
    };

    siswaList[idx] = updated;
    writeSiswa(siswaList);

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal mengupdate data" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// DELETE /api/siswa/[id]
// Hapus siswa + file foto kalau ada
// ─────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const siswaList = readSiswa();
    const idx = siswaList.findIndex((s) => s.id === params.id);

    if (idx === -1) {
      return NextResponse.json(
        { success: false, message: "Siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    const siswa = siswaList[idx];

    // Hapus file foto dari disk kalau ada
    if (siswa.foto) {
      const fotoPath = path.join(process.cwd(), "public", siswa.foto);
      if (fs.existsSync(fotoPath)) {
        fs.unlinkSync(fotoPath);
      }
    }

    siswaList.splice(idx, 1);
    writeSiswa(siswaList);

    return NextResponse.json({
      success: true,
      message: `Siswa ${siswa.nama} berhasil dihapus`,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal menghapus siswa" },
      { status: 500 }
    );
  }
}
