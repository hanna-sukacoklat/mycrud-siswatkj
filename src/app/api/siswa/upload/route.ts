import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

// ─────────────────────────────────────────
// POST /api/siswa/upload
// Upload foto siswa ke /public/uploads/
// Body: FormData dengan field "foto" (file gambar)
// Response: { success, url } — url siap dipakai di <img src={url}>
// ─────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("foto") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "File foto tidak ditemukan" },
        { status: 400 }
      );
    }

    // Validasi tipe file (hanya gambar)
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: "Format file harus JPG, PNG, WEBP, atau GIF" },
        { status: 400 }
      );
    }

    // Validasi ukuran file (max 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, message: "Ukuran file maksimal 5MB" },
        { status: 400 }
      );
    }

    // Buat nama file unik agar tidak bentrok
    const ext = file.name.split(".").pop() || "jpg";
    const fileName = `${uuidv4()}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    // Buat folder uploads kalau belum ada
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Simpan file ke disk
    const filePath = path.join(uploadDir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    // Return URL yang bisa langsung dipakai di frontend
    const url = `/uploads/${fileName}`;
    return NextResponse.json({ success: true, url });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal mengupload foto" },
      { status: 500 }
    );
  }
}
