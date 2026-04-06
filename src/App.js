import React, { useState } from "react";

const MAPEL = [
  "Matematika", "IPA / Sains", "IPS", "Bahasa Indonesia", "Bahasa Inggris",
  "Sejarah", "Geografi", "Ekonomi", "Biologi", "Fisika", "Kimia",
  "PPKN", "Seni Budaya", "Prakarya", "Informatika", "Lainnya"
];

const TAKSONOMI = [
  { kode: "C1", label: "C1 – Mengingat" },
  { kode: "C2", label: "C2 – Memahami" },
  { kode: "C3", label: "C3 – Mengaplikasikan" },
  { kode: "C4", label: "C4 – Menganalisis" },
  { kode: "C5", label: "C5 – Mengevaluasi" },
  { kode: "C6", label: "C6 – Mencipta" },
];

const JUMLAH_SOAL = [1, 3, 5, 10];

export default function HOTSGenerator() {
  const [form, setForm] = useState({
    mapel: "",
    tp: "",
    materi: "",
    indikator: "",
    taksonomi: "C4",
    bergambar: false,
    jumlah: 3,
  });
  const [hasil, setHasil] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const taksLabel = TAKSONOMI.find(t => t.kode === form.taksonomi)?.label || "";
  const isHOTS = ["C4", "C5", "C6"].includes(form.taksonomi);

  const validate = () => {
    if (!form.mapel) return "Mata Pelajaran wajib dipilih!";
    if (!form.tp.trim()) return "Tujuan Pembelajaran (TP) wajib diisi!";
    if (!form.materi.trim()) return "Materi wajib diisi!";
    if (!form.indikator.trim()) return "Indikator Soal wajib diisi!";
    return null;
  };

  const generate = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError(""); setLoading(true); setHasil("");

    const bergambarNote = form.bergambar
      ? `Soal HARUS menggunakan stimulus visual. Deskripsikan gambar/grafik/diagram secara detail dalam teks, lengkap dengan keterangan sumbu, label, angka, atau elemen visual. Tambahkan tag [GAMBAR DIPERLUKAN] dan instruksi singkat untuk guru cara membuat gambar tersebut.`
      : `Soal tidak menggunakan gambar. Gunakan stimulus berupa teks, data tabel, kutipan, atau narasi situasi nyata.`;

    const prompt = `Kamu adalah pengembang soal profesional berpengalaman untuk pendidikan Indonesia. Tugasmu membuat soal yang sesuai standar penilaian Kurikulum Merdeka.

Buat ${form.jumlah} butir soal dengan spesifikasi berikut:

IDENTITAS SOAL
• Mata Pelajaran      : ${form.mapel}
• Tujuan Pembelajaran : ${form.tp}
• Materi              : ${form.materi}
• Indikator Soal      : ${form.indikator}
• Taksonomi Bloom     : ${taksLabel}
• Soal Bergambar      : ${form.bergambar ? "Ya" : "Tidak"}

KETENTUAN STIMULUS:
${bergambarNote}

KETENTUAN UMUM:
1. Soal harus sesuai indikator yang diberikan
2. Tingkat kognitif tepat sesuai taksonomi ${taksLabel}
3. Gunakan konteks yang relevan dengan kehidupan nyata siswa Indonesia
4. Buat soal dalam format Pilihan Ganda dengan 5 opsi (A–E) standar SMA, 1 kunci jawaban benar
5. Setiap soal wajib disertai KUNCI JAWABAN dan PEMBAHASAN singkat yang jelas

FORMAT OUTPUT setiap butir soal:
---
Soal No. [N]

Stimulus:
[tulis stimulus di sini]

Pertanyaan:
[rumusan pertanyaan]

A. ...
B. ...
C. ...
D. ...
E. ...

Kunci Jawaban: [huruf]
Pembahasan: [penjelasan singkat mengapa jawaban tersebut benar]
---`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 3000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Tidak ada respons.";
      setHasil(text);
    } catch (e) {
      setError("Gagal menghubungi AI. Coba lagi.");
    }
    setLoading(false);
  };

  const copy = () => {
    navigator.clipboard.writeText(hasil);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #0d1f2d 0%, #162636 60%, #0d1f2d 100%)", margin: 0, padding: 0 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Source+Sans+3:wght@300;400;600&display=swap');
        * { box-sizing: border-box; }
        .card { background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.09); border-radius: 14px; backdrop-filter: blur(12px); }
        .field-label { color: #8fa3b1; font-size: 11px; font-weight: 600; letter-spacing: 1.3px; text-transform: uppercase; margin-bottom: 7px; font-family: 'Source Sans 3', sans-serif; display: flex; align-items: center; gap: 6px; }
        .required { color: #d4a847; }
        select, textarea, input[type="text"] { background: rgba(255,255,255,0.05) !important; border: 1px solid rgba(255,255,255,0.12) !important; color: #e2d6c2 !important; border-radius: 9px; padding: 11px 14px; width: 100%; font-family: 'Source Sans 3', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s, background 0.2s; resize: vertical; }
        select:focus, textarea:focus, input[type="text"]:focus { border-color: #d4a847 !important; background: rgba(255,255,255,0.07) !important; }
        select option { background: #162636; color: #e2d6c2; }
        select { cursor: pointer; }
        textarea::placeholder, input::placeholder { color: #4a6070 !important; }
        .chip { background: rgba(212,168,71,0.08); border: 1px solid rgba(212,168,71,0.22); color: #c4983a; border-radius: 20px; padding: 6px 15px; font-size: 13px; cursor: pointer; transition: all 0.18s; font-family: 'Source Sans 3', sans-serif; white-space: nowrap; }
        .chip.active { background: #d4a847; color: #0d1f2d; border-color: #d4a847; font-weight: 600; }
        .chip:hover:not(.active) { background: rgba(212,168,71,0.16); }
        .chip-hots { border-color: rgba(255,110,70,0.35); color: #ff8c60; background: rgba(255,110,70,0.07); }
        .chip-hots.active { background: linear-gradient(135deg, #ff6b35, #d94a18); color: #fff; border-color: #ff6b35; }
        .chip-hots:hover:not(.active) { background: rgba(255,110,70,0.14); }
        .section-label { font-family: 'Source Sans 3', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: #d4a847; margin-bottom: 18px; padding-bottom: 10px; border-bottom: 1px solid rgba(212,168,71,0.15); }
        .divider { border: none; border-top: 1px solid rgba(255,255,255,0.07); margin: 24px 0; }
        .btn-generate { background: linear-gradient(135deg, #d4a847 0%, #b8852a 100%); color: #0d1f2d; border: none; border-radius: 10px; padding: 15px 32px; font-size: 15px; font-weight: 700; cursor: pointer; width: 100%; font-family: 'Playfair Display', serif; letter-spacing: 0.5px; transition: all 0.2s; margin-top: 4px; }
        .btn-generate:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(212,168,71,0.32); }
        .btn-generate:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
        .toggle-wrap { display: flex; align-items: center; gap: 12px; cursor: pointer; user-select: none; width: fit-content; }
        .toggle-track { width: 50px; height: 27px; border-radius: 14px; position: relative; transition: background 0.25s; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); flex-shrink: 0; }
        .toggle-track.on { background: #d4a847; border-color: #d4a847; }
        .toggle-thumb { width: 21px; height: 21px; border-radius: 50%; background: #fff; position: absolute; top: 2px; left: 3px; transition: left 0.25s; box-shadow: 0 1px 5px rgba(0,0,0,0.3); }
        .toggle-track.on .toggle-thumb { left: 26px; }
        .hasil-box { white-space: pre-wrap; color: #ddd0b8; font-family: 'Source Sans 3', sans-serif; font-size: 14px; line-height: 1.9; }
        .scroll-box { max-height: 580px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(212,168,71,0.25) transparent; }
        .scroll-box::-webkit-scrollbar { width: 4px; }
        .scroll-box::-webkit-scrollbar-thumb { background: rgba(212,168,71,0.25); border-radius: 4px; }
        .pulse { animation: pulse 1.4s ease-in-out infinite; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(0.8)} }
        .error-box { color: #e08080; font-size: 13px; margin-bottom: 16px; font-family: 'Source Sans 3', sans-serif; padding: 10px 14px; background: rgba(224,112,112,0.07); border-radius: 8px; border: 1px solid rgba(224,112,112,0.18); }
        .hots-badge { background: linear-gradient(135deg,#ff6b35,#d94a18); color: #fff; font-size: 9px; font-weight: 700; letter-spacing: 1.5px; padding: 2px 7px; border-radius: 4px; }
        .info-note { font-size: 12px; color: #7a6540; font-family: 'Source Sans 3', sans-serif; line-height: 1.5; padding: 9px 12px; background: rgba(212,168,71,0.05); border-radius: 7px; border: 1px solid rgba(212,168,71,0.12); margin-top: 10px; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "44px 24px 20px", textAlign: "center" }}>
        <div style={{ color: "#d4a847", fontSize: 10, letterSpacing: 4, fontFamily: "'Source Sans 3', sans-serif", marginBottom: 14 }}>✦ ALAT BANTU GURU ✦</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px, 6vw, 42px)", color: "#e8dcc8", margin: "0 0 10px", fontWeight: 900, lineHeight: 1.1 }}>
          Generator Soal HOTS
        </h1>
        <p style={{ color: "#6a8494", fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", margin: 0 }}>
          Sesuai standar Kurikulum Merdeka · Berbasis AI
        </p>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "0 16px 70px" }}>
        <div className="card" style={{ padding: "30px 28px" }}>

          <div className="section-label">Identitas</div>

          {/* 1. Mata Pelajaran */}
          <div style={{ marginBottom: 20 }}>
            <div className="field-label">Mata Pelajaran <span className="required">*</span></div>
            <select value={form.mapel} onChange={e => set("mapel", e.target.value)}>
              <option value="">— Pilih mata pelajaran —</option>
              {MAPEL.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {/* 2. TP */}
          <div style={{ marginBottom: 20 }}>
            <div className="field-label">Tujuan Pembelajaran (TP) <span className="required">*</span></div>
            <textarea
              rows={2}
              placeholder="Contoh: Peserta didik mampu menganalisis dampak perubahan iklim terhadap ekosistem laut di Indonesia."
              value={form.tp}
              onChange={e => set("tp", e.target.value)}
            />
          </div>

          {/* 3. Materi */}
          <div style={{ marginBottom: 20 }}>
            <div className="field-label">Materi <span className="required">*</span></div>
            <input
              type="text"
              placeholder="Contoh: Perubahan Iklim, SPLTV, Proklamasi Kemerdekaan..."
              value={form.materi}
              onChange={e => set("materi", e.target.value)}
            />
          </div>

          {/* 4. Indikator Soal */}
          <div style={{ marginBottom: 20 }}>
            <div className="field-label">Indikator Soal <span className="required">*</span></div>
            <textarea
              rows={2}
              placeholder="Contoh: Disajikan data suhu laut 10 tahun terakhir, siswa dapat mengidentifikasi pola dan dampaknya terhadap biodiversitas."
              value={form.indikator}
              onChange={e => set("indikator", e.target.value)}
            />
          </div>

          <hr className="divider" />
          <div className="section-label">Konfigurasi</div>

          {/* 5. Taksonomi */}
          <div style={{ marginBottom: 22 }}>
            <div className="field-label">
              Taksonomi Bloom <span className="required">*</span>
              {isHOTS && <span className="hots-badge">HOTS</span>}
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {TAKSONOMI.map(t => {
                const isH = ["C4","C5","C6"].includes(t.kode);
                return (
                  <button key={t.kode} className={`chip ${isH ? "chip-hots" : ""} ${form.taksonomi === t.kode ? "active" : ""}`} onClick={() => set("taksonomi", t.kode)}>
                    {t.label}
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 9, fontSize: 12, color: "#4e6878", fontFamily: "'Source Sans 3', sans-serif" }}>
              {isHOTS ? "🔥 C4–C6 adalah ranah HOTS (Higher Order Thinking Skills)" : "C1–C3 adalah ranah LOTS (Lower Order Thinking Skills)"}
            </div>
          </div>

          {/* 6. Bergambar + Jumlah */}
          <div style={{ display: "flex", gap: 40, flexWrap: "wrap", marginBottom: 24, alignItems: "flex-start" }}>
            <div>
              <div className="field-label">Soal Bergambar</div>
              <div className="toggle-wrap" onClick={() => set("bergambar", !form.bergambar)}>
                <div className={`toggle-track ${form.bergambar ? "on" : ""}`}>
                  <div className="toggle-thumb" />
                </div>
                <span style={{ color: form.bergambar ? "#d4a847" : "#5a7080", fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", fontWeight: form.bergambar ? 600 : 400, transition: "color 0.2s" }}>
                  {form.bergambar ? "Ya" : "Tidak"}
                </span>
              </div>
              {form.bergambar && (
                <div className="info-note">ℹ️ AI akan mendeskripsikan stimulus visual beserta panduan untuk guru.</div>
              )}
            </div>

            <div>
              <div className="field-label">Jumlah Soal</div>
              <div style={{ display: "flex", gap: 7 }}>
                {JUMLAH_SOAL.map(n => (
                  <button key={n} className={`chip ${form.jumlah === n ? "active" : ""}`} onClick={() => set("jumlah", n)}>{n}</button>
                ))}
              </div>
            </div>
          </div>

          {error && <div className="error-box">⚠ {error}</div>}

          <button className="btn-generate" onClick={generate} disabled={loading}>
            {loading ? "⏳  Membuat soal..." : "✦  Generate Soal"}
          </button>

          <div style={{ marginTop: 14, textAlign: "center", padding: "11px 16px", background: "rgba(212,168,71,0.06)", border: "1px solid rgba(212,168,71,0.15)", borderRadius: 10, fontFamily: "'Source Sans 3', sans-serif" }}>
            <span style={{ color: "#7a6540", fontSize: 12 }}>💛 Dukung pengembangan aplikasi ini · Dana </span>
            <span style={{ color: "#d4a847", fontSize: 13, fontWeight: 600 }}>0857-4331-0426</span>
          </div>
        </div>

        {/* Hasil */}
        {(loading || hasil) && (
          <div className="card" style={{ padding: "28px", marginTop: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", color: "#d4a847", fontSize: 18, fontWeight: 700 }}>
                {loading ? "Sedang dibuat..." : `${form.jumlah} Soal Siap ✦`}
              </div>
              {hasil && (
                <button onClick={copy} style={{ background: copied ? "rgba(80,200,100,0.12)" : "rgba(212,168,71,0.08)", border: `1px solid ${copied ? "rgba(80,200,100,0.35)" : "rgba(212,168,71,0.25)"}`, color: copied ? "#70c854" : "#c4983a", borderRadius: 8, padding: "7px 16px", fontSize: 13, cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", transition: "all 0.2s" }}>
                  {copied ? "✓ Tersalin!" : "Salin Semua"}
                </button>
              )}
            </div>
            {loading && (
              <div style={{ display: "flex", gap: 7, alignItems: "center", padding: "10px 0" }}>
                {[0,1,2].map(i => <div key={i} className="pulse" style={{ width: 9, height: 9, borderRadius: "50%", background: "#d4a847", animationDelay: `${i * 0.28}s` }} />)}
                <span style={{ color: "#6a8494", fontSize: 13, fontFamily: "'Source Sans 3', sans-serif", marginLeft: 8 }}>AI sedang menyusun soal…</span>
              </div>
            )}
            {hasil && <div className="scroll-box"><div className="hasil-box">{hasil}</div></div>}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 36, fontFamily: "'Source Sans 3', sans-serif" }}>
          <div style={{ color: "#2e4555", fontSize: 11.5, marginBottom: 10 }}>
            Powered by Claude AI · Dibuat untuk guru-guru Indonesia
          </div>
          <div style={{ display: "inline-block", background: "rgba(212,168,71,0.07)", border: "1px solid rgba(212,168,71,0.18)", borderRadius: 10, padding: "12px 20px" }}>
            <div style={{ color: "#7a6540", fontSize: 12, marginBottom: 4 }}>
              💛 Dukung pengembangan aplikasi ini
            </div>
            <div style={{ color: "#c4983a", fontSize: 13, fontWeight: 600, letterSpacing: 0.3 }}>
              Dana · <span style={{ color: "#e8dcc8" }}>0857-4331-0426</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}