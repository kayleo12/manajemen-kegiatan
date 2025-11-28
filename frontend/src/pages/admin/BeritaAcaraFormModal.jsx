// src/pages/admin/BeritaAcaraFormModal.jsx

import { useEffect, useRef, useState } from "react";
import { Save, XCircle, UploadCloud, Trash2, X, FileText } from "lucide-react";
import api from "../../api/api";
import { toast } from "react-toastify";

/* ================= Helper status kegiatan (SAMA dengan daftar kegiatan) ================ */
function getStatusKegiatan(tanggal, waktu) {
  if (!tanggal) return "belum";
  const start = new Date(tanggal);
  if (Number.isNaN(start.getTime())) return "belum";

  const now = new Date();
  const [h, m] = waktu ? waktu.split(":").map(Number) : [0, 0];
  start.setHours(h || 0, m || 0, 0, 0);

  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  if (now < start) return "belum";
  if (now >= start && now <= end) return "sedang";
  return "selesai";
}
/* ===================================================================== */

/** ================= Helper: konversi ke JPEG di browser ================= */
async function imageFileToJpegBlob(
  file,
  quality = 0.9,
  maxW = 3000,
  maxH = 3000
) {
  const dataUrl = await new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = dataUrl;
  });

  let { width, height } = img;
  const ratio = Math.min(maxW / width, maxH / height, 1);
  width = Math.round(width * ratio);
  height = Math.round(height * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );
  if (!blob) throw new Error("Konversi JPEG gagal");

  const base = file.name.replace(/\.[^/.]+$/, "");
  const jpegFile = new File([blob], `${base}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
  return jpegFile;
}
/** ====================================================================== */

export default function BeritaAcaraFormModal({ onClose, onSuccess }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const inputFileRef = useRef(null);

  const [form, setForm] = useState({
    id_kegiatan: "",
    notulensi: "",
    tanggapan: "",
    notulis: "",
  });

  const [eligible, setEligible] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [fotoBaru, setFotoBaru] = useState([]); // File JPEG hasil konversi
  const [previewFoto, setPreviewFoto] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  // ========= Lock scroll + ESC =========
  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleBackdrop = (e) => {
    if (panelRef.current && !panelRef.current.contains(e.target)) onClose?.();
  };

  // ================== LOAD KEGIATAN SELESAI + BELUM PUNYA BA ==================
  useEffect(() => {
    (async () => {
      try {
        const [resK, resBA] = await Promise.all([
          api.get("/kegiatan"),
          api.get("/berita-acara"),
        ]);

        const allKegiatan = Array.isArray(resK.data) ? resK.data : [];
        const used = new Set(
          (Array.isArray(resBA.data) ? resBA.data : []).map((ba) =>
            String(ba.id_kegiatan)
          )
        );

        const selesai = allKegiatan.filter((k) => {
          const status = getStatusKegiatan(k.tanggal, k.waktu);
          return status === "selesai" && !used.has(String(k.id_kegiatan));
        });

        selesai.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
        setEligible(selesai);
      } catch (e) {
        console.error("Gagal memuat data awal:", e);
        setEligible([]);
      }
    })();
  }, []);
  // ============================================================================

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openPicker = () => inputFileRef.current?.click();

  async function pushAndConvertFiles(files) {
    const arr = Array.from(files || []);
    if (!arr.length) return;

    const nextJPEGs = [];
    const nextPrev = [];

    for (const f of arr) {
      try {
        const jf = await imageFileToJpegBlob(f, 0.9);
        nextJPEGs.push(jf);

        const key = `${jf.name}-${jf.size}-${jf.lastModified}`;
        const url = URL.createObjectURL(jf);
        nextPrev.push({ key, url, name: jf.name, size: jf.size });
      } catch (err) {
        console.error("Gagal konversi JPEG:", err);
      }
    }

    setFotoBaru((prev) => [...prev, ...nextJPEGs]);
    setPreviewFoto((prev) => [...prev, ...nextPrev]);
  }

  const handleFileChange = async (e) => {
    const files = e.target.files;
    await pushAndConvertFiles(files);
    e.target.value = "";
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    await pushAndConvertFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const removeNewPhoto = (key) => {
    const target = previewFoto.find((p) => p.key === key);
    if (target) URL.revokeObjectURL(target.url);
    setPreviewFoto((prev) => prev.filter((p) => p.key !== key));
    setFotoBaru((prev) =>
      prev.filter((f) => `${f.name}-${f.size}-${f.lastModified}` !== key)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v ?? ""));
      fotoBaru.forEach((f) => formData.append("foto[]", f));

      await api.post("/berita-acara", formData, {
        headers: { Accept: "application/json" },
      });

      // 🚀 TOAST BERHASIL
      toast.success("Berhasil menambahkan Berita Acara!");

      setMessage("✅ Berita acara berhasil disimpan.");
      onSuccess?.();

      setTimeout(() => onClose?.(), 800);
    } catch (err) {
      console.error("Gagal menyimpan berita acara:", err.response?.data || err);

      // ❌ TOAST ERROR
      toast.error(
        err.response?.data?.message
          ? `Gagal: ${err.response.data.message}`
          : "Gagal menyimpan berita acara"
      );

      setMessage(
        `❌ Gagal menyimpan berita acara${
          err.response?.data?.message ? `: ${err.response.data.message}` : "."
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const noEligible = eligible.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onMouseDown={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ba-modal-title"
    >
      <div
        ref={panelRef}
        onMouseDown={(e) => e.stopPropagation()}
        className="
          relative z-50
          w-full sm:max-w-4xl
          bg-gradient-to-b from-white to-gray-50/90
          backdrop-blur-md shadow-2xl ring-1 ring-gray-200
          rounded-2xl overflow-hidden
          h-[92dvh] sm:h-auto sm:max-h-[90dvh]
          flex flex-col
          transition-all duration-300 ease-in-out
        "
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <FileText className="text-blue-600" size={22} />
            <div>
              <h2
                id="ba-modal-title"
                className="text-lg sm:text-2xl font-bold text-gray-800"
              >
                Tambah Berita Acara
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Lengkapi berita acara untuk kegiatan yang sudah selesai.
              </p>
            </div>
            <button
              ref={closeBtnRef}
              onClick={onClose}
              className="ml-auto inline-flex items-center justify-center rounded-full p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Tutup modal"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 custom-scroll elegant-scroll">
          {message && (
            <div
              className={`mb-2 px-4 py-3 rounded-lg text-center text-sm font-medium ${
                message.includes("berhasil")
                  ? "bg-green-100 text-green-700 border border-green-300"
                  : "bg-red-100 text-red-700 border border-red-300"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Pilih Kegiatan */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Pilih Kegiatan
              </label>
              <div className="relative">
                <select
                  name="id_kegiatan"
                  value={form.id_kegiatan}
                  onChange={handleChange}
                  className="w-full appearance-none px-4 py-2.5 pr-10 border border-gray-300 rounded-lg
                             focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-800"
                  required
                  disabled={noEligible}
                >
                  <option value="">
                    {noEligible
                      ? "-- Tidak ada kegiatan yang memenuhi --"
                      : "-- Pilih Kegiatan --"}
                  </option>
                  {eligible.map((k) => (
                    <option key={k.id_kegiatan} value={k.id_kegiatan}>
                      {k.judul_kegiatan}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="text-[12px] text-gray-500 mt-1">
                Hanya menampilkan <b>kegiatan yang sudah selesai</b> dan{" "}
                <b>belum punya berita acara</b>.
              </p>
            </div>

            {/* Notulensi */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Notulensi
              </label>
              <textarea
                name="notulensi"
                value={form.notulensi}
                onChange={handleChange}
                rows={6}
                className="w-full border border-gray-300 rounded-lg p-3
                           focus:ring-2 focus:ring-blue-500 focus:outline-none
                           bg-white text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* Tanggapan */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Tanggapan
              </label>
              <textarea
                name="tanggapan"
                value={form.tanggapan}
                onChange={handleChange}
                rows={4}
                className="w-full border border-gray-300 rounded-lg p-3
                           focus:ring-2 focus:ring-blue-500 focus:outline-none
                           bg-white text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* Notulis */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Notulis
              </label>
              <input
                type="text"
                name="notulis"
                value={form.notulis}
                onChange={handleChange}
                placeholder="Nama pencatat (notulis)"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5
                           focus:ring-2 focus:ring-blue-500 focus:outline-none
                           bg-white text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* Upload Foto (JPEG) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Foto Dokumentasi
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={openPicker}
                className={`rounded-xl border-2 border-dashed p-6 transition cursor-pointer ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 bg-gray-50"
                }`}
              >
                <div className="flex flex-col items-center gap-2 text-center select-none">
                  <UploadCloud size={28} className="text-gray-500" />
                  <p className="text-sm text-gray-600">
                    Seret & letakkan gambar (PNG/WEBP/GIF/BMP/…), otomatis
                    dikonversi ke <b>JPEG</b>, atau{" "}
                    <span className="text-blue-700 font-medium underline">
                      pilih file
                    </span>
                  </p>
                </div>

                <input
                  ref={inputFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />

                {previewFoto.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {previewFoto.map((p) => (
                      <div
                        key={p.key}
                        className="group relative border rounded-lg overflow-hidden bg-white shadow-sm"
                      >
                        <img
                          src={p.url}
                          alt={p.name}
                          className="w-full h-32 object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNewPhoto(p.key);
                          }}
                          className="absolute top-2 right-2 bg-white/90 hover:bg-white text-red-600 rounded-full p-1 shadow"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-[12px] text-gray-500 mt-2">
                Semua gambar akan <b>disimpan sebagai JPEG</b> agar kompatibel
                dengan PDF.
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 z-10 bg-white border-t px-4 sm:px-6 py-3">
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition"
            >
              <XCircle size={18} /> Batal
            </button>
            <button
              type="submit"
              onClick={(e) => {
                const formEl = panelRef.current?.querySelector("form");
                formEl?.dispatchEvent(
                  new Event("submit", { cancelable: true, bubbles: true })
                );
              }}
              disabled={loading || !form.id_kegiatan || noEligible}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg shadow disabled:opacity-50"
            >
              <Save size={18} /> {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
