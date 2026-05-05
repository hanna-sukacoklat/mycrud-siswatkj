"use client";

import { useState, useEffect, useRef } from "react";

type Siswa = {
  id: string;
  nama: string;
  kelas: string;
  absen: number;
  foto: string | null;
  createdAt: string;
  updatedAt: string;
};

type FormData = {
  nama: string;
  kelas: string;
  absen: string;
};

export default function Home() {
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State modal
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({ nama: "", kelas: "", absen: "" });
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [hapusFoto, setHapusFoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // State konfirmasi hapus
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteName, setDeleteName] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  // ── Ambil semua data siswa ──
  async function fetchSiswa() {
    setLoading(true);
    try {
      const res = await fetch("/api/siswa");
      const json = await res.json();
      if (json.success) setSiswaList(json.data);
      else setError(json.message);
    } catch {
      setError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchSiswa(); }, []);

  // ── Buka modal tambah ──
  function openAdd() {
    setEditId(null);
    setForm({ nama: "", kelas: "", absen: "" });
    setFotoFile(null);
    setFotoPreview(null);
    setHapusFoto(false);
    setFormError("");
    setShowModal(true);
  }

  // ── Buka modal edit ──
  function openEdit(s: Siswa) {
    setEditId(s.id);
    setForm({ nama: s.nama, kelas: s.kelas, absen: String(s.absen) });
    setFotoFile(null);
    setFotoPreview(s.foto);
    setHapusFoto(false);
    setFormError("");
    setShowModal(true);
  }

  // ── Handle pilih foto ──
  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoFile(file);
    setHapusFoto(false);
    const reader = new FileReader();
    reader.onload = (ev) => setFotoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function hapusFotoHandler() {
    setFotoFile(null);
    setFotoPreview(null);
    setHapusFoto(true);
    if (fileRef.current) fileRef.current.value = "";
  }

  // ── Simpan (tambah / edit) ──
  async function handleSave() {
    setFormError("");
    if (!form.nama.trim()) return setFormError("Nama wajib diisi");
    if (!form.kelas.trim()) return setFormError("Kelas wajib diisi");
    if (!form.absen) return setFormError("Nomor absen wajib diisi");

    setSaving(true);
    try {
      // Upload foto dulu kalau ada file baru
      let fotoUrl: string | null | undefined = undefined;

      if (fotoFile) {
        const fd = new FormData();
        fd.append("foto", fotoFile);
        const upRes = await fetch("/api/siswa/upload", { method: "POST", body: fd });
        const upJson = await upRes.json();
        if (!upJson.success) return setFormError(upJson.message);
        fotoUrl = upJson.url;
      } else if (hapusFoto) {
        fotoUrl = null;
      }

      const payload: Record<string, unknown> = {
        nama: form.nama.trim(),
        kelas: form.kelas.trim(),
        absen: Number(form.absen),
      };
      if (fotoUrl !== undefined) payload.foto = fotoUrl;

      const url = editId ? `/api/siswa/${editId}` : "/api/siswa";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!json.success) {
        setFormError(json.message);
        return;
      }

      setShowModal(false);
      fetchSiswa();
    } catch {
      setFormError("Terjadi kesalahan, coba lagi");
    } finally {
      setSaving(false);
    }
  }

  // ── Hapus siswa ──
  async function handleDelete() {
    if (!deleteId) return;
    try {
      await fetch(`/api/siswa/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      fetchSiswa();
    } catch {
      alert("Gagal menghapus siswa");
    }
  }

  // ── Render ──
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1rem", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Data Absensi Siswa</h1>
          <p style={{ color: "#666", fontSize: 14, margin: "4px 0 0" }}>
            {siswaList.length} siswa terdaftar
          </p>
        </div>
        <button onClick={openAdd} style={btnPrimary}>+ Tambah Siswa</button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {loading ? (
        <p style={{ color: "#888", textAlign: "center", padding: 40 }}>Memuat data...</p>
      ) : siswaList.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "#888", border: "1px dashed #ddd", borderRadius: 12 }}>
          <p>Belum ada data siswa.</p>
          <button onClick={openAdd} style={{ ...btnPrimary, marginTop: 12 }}>+ Tambah Siswa Pertama</button>
        </div>
      ) : (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                <th style={th}>Foto</th>
                <th style={th}>Nama</th>
                <th style={th}>Kelas</th>
                <th style={th}>No. Absen</th>
                <th style={th}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {siswaList.map((s) => {
                const inits = s.nama.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <tr key={s.id} style={{ borderTop: "1px solid #e5e7eb" }}>
                    <td style={td}>
                      {s.foto ? (
                        <img src={s.foto} alt={s.nama} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 13, color: "#065f46" }}>
                          {inits}
                        </div>
                      )}
                    </td>
                    <td style={{ ...td, fontWeight: 500 }}>{s.nama}</td>
                    <td style={td}>{s.kelas}</td>
                    <td style={td}>
                      <span style={{ background: "#ecfdf5", color: "#065f46", padding: "2px 10px", borderRadius: 6, fontWeight: 600 }}>
                        {s.absen}
                      </span>
                    </td>
                    <td style={td}>
                      <button onClick={() => openEdit(s)} style={btnEdit}>Edit</button>
                      <button onClick={() => { setDeleteId(s.id); setDeleteName(s.nama); }} style={btnDel}>Hapus</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Modal Tambah / Edit ── */}
      {showModal && (
        <div style={overlay}>
          <div style={modal}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>
              {editId ? "Edit Data Siswa" : "Tambah Siswa"}
            </h2>

            <label style={lbl}>Nama Lengkap</label>
            <input style={inp} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Budi Santoso" />

            <label style={lbl}>Kelas</label>
            <input style={inp} value={form.kelas} onChange={(e) => setForm({ ...form, kelas: e.target.value })} placeholder="Contoh: X-A" />

            <label style={lbl}>Nomor Absen</label>
            <input style={inp} type="number" min={1} value={form.absen} onChange={(e) => setForm({ ...form, absen: e.target.value })} placeholder="Contoh: 12" />

            <label style={lbl}>Foto Siswa</label>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              {fotoPreview ? (
                <img src={fotoPreview} alt="preview" style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "1px solid #e5e7eb" }} />
              ) : (
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#f3f4f6", border: "1px dashed #d1d5db", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#9ca3af", textAlign: "center" }}>
                  No foto
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFoto} style={{ fontSize: 13 }} />
                {fotoPreview && (
                  <button onClick={hapusFotoHandler} style={{ ...btnEdit, color: "#dc2626", borderColor: "#dc2626" }}>Hapus foto</button>
                )}
              </div>
            </div>

            {formError && <p style={{ color: "red", fontSize: 13, marginBottom: 12 }}>{formError}</p>}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={btnSecondary} disabled={saving}>Batal</button>
              <button onClick={handleSave} style={btnPrimary} disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Konfirmasi Hapus ── */}
      {deleteId && (
        <div style={overlay}>
          <div style={{ ...modal, maxWidth: 320 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Hapus Siswa?</h2>
            <p style={{ fontSize: 14, color: "#666", marginBottom: 20 }}>
              Data <b>{deleteName}</b> akan dihapus permanen dan tidak bisa dikembalikan.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteId(null)} style={btnSecondary}>Batal</button>
              <button onClick={handleDelete} style={{ ...btnPrimary, background: "#dc2626", borderColor: "#dc2626" }}>Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

// ── Styles ──
const btnPrimary: React.CSSProperties = { padding: "8px 18px", background: "#059669", color: "#fff", border: "1px solid #047857", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 500 };
const btnSecondary: React.CSSProperties = { padding: "8px 18px", background: "#fff", color: "#374151", border: "1px solid #d1d5db", borderRadius: 8, cursor: "pointer", fontSize: 14 };
const btnEdit: React.CSSProperties = { padding: "4px 12px", background: "#fff", color: "#374151", border: "1px solid #d1d5db", borderRadius: 6, cursor: "pointer", fontSize: 12, marginRight: 6 };
const btnDel: React.CSSProperties = { padding: "4px 12px", background: "#fff", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: 6, cursor: "pointer", fontSize: 12 };
const th: React.CSSProperties = { padding: "10px 14px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280" };
const td: React.CSSProperties = { padding: "10px 14px" };
const overlay: React.CSSProperties = { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 };
const modal: React.CSSProperties = { background: "#fff", borderRadius: 12, padding: 24, width: "100%", maxWidth: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" };
const lbl: React.CSSProperties = { display: "block", fontSize: 12, color: "#6b7280", marginBottom: 4 };
const inp: React.CSSProperties = { width: "100%", padding: "8px 10px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, marginBottom: 14, boxSizing: "border-box" };
