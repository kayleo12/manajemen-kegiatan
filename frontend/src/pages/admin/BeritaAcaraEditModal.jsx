// src/pages/admin/BeritaAcaraEditModal.jsx

import { useEffect, useRef, useState } from "react";
import {
  Save,
  XCircle,
  Trash2,
  UploadCloud,
  AlertTriangle,
  X,
  FileText,
} from "lucide-react";
import api from "../../api/api";
import { toast } from "react-toastify";

export default function BeritaAcaraEditModal({ id, onClose, onSuccess }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const inputFileRef = useRef(null);

  const [form, setForm] = useState({
    notulis: "",
    notulensi: "",
    tanggapan: "",
  });

  const [fotoLama, setFotoLama] = useState([]);
  const [fotoBaru, setFotoBaru] = useState([]);
  const [previewFoto, setPreviewFoto] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isDragging, setIsDragging] = useState(false);

  // modal konfirmasi hapus foto lama
  const [showDeleteFotoModal, setShowDeleteFotoModal] = useState(false);
  const [selectedFotoId, setSelectedFotoId] = useState(null);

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

  // 🧩 Ambil data berita acara + foto
  useEffect(() => {
    if (!id) return;

    api
      .get(`/berita-acara/${id}`)
      .then((res) => {
        setForm({
          notulis: res.data.notulis || "",
          notulensi: res.data.notulensi || "",
          tanggapan: res.data.tanggapan || "",
        });
        // asumsikan backend kirim array `foto` dengan field `url`
        setFotoLama(res.data.foto || []);
      })
      .catch((err) => {
        console.error("Gagal memuat data:", err);
        toast.error("Gagal memuat berita acara");
      });
  }, [id]);

  // 🧩 Input text
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // === Upload foto baru (drag / select) ===
  const openPicker = () => inputFileRef.current?.click();

  const pushFiles = (files) => {
    const arr = Array.from(files || []);
    if (!arr.length) return;

    const nextFiles = [...fotoBaru];
    const nextPrev = [...previewFoto];

    arr.forEach((f) => {
      const key = `${f.name}-${f.size}-${f.lastModified}`;
      if (!nextPrev.some((p) => p.key === key)) {
        nextFiles.push(f);
        nextPrev.push({
          key,
          url: URL.createObjectURL(f),
          name: f.name,
          size: f.size,
        });
      }
    });

    setFotoBaru(nextFiles);
    setPreviewFoto(nextPrev);
  };

  const handleFileChange = (e) => {
    pushFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    pushFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  // 🧩 Hapus foto baru dari preview
  const removeNewPhoto = (key) => {
    const target = previewFoto.find((p) => p.key === key);
    if (target) URL.revokeObjectURL(target.url);
    setPreviewFoto((prev) => prev.filter((p) => p.key !== key));
    setFotoBaru((prev) =>
      prev.filter((f) => `${f.name}-${f.size}-${f.lastModified}` !== key)
    );
  };

  // 🧩 Modal konfirmasi hapus foto lama
  const confirmDeleteFoto = (fotoId) => {
    setSelectedFotoId(fotoId);
    setShowDeleteFotoModal(true);
  };

  const handleDeleteFoto = async () => {
    if (!selectedFotoId) {
      toast.error("ID foto tidak ditemukan!");
      return;
    }
    try {
      await api.delete(`/berita-acara-foto/${selectedFotoId}`);
      setFotoLama((prev) =>
        prev.filter(
          (f) =>
            f.id_berita_acara_foto !== selectedFotoId && f.id !== selectedFotoId
        )
      );
      toast.success("Foto berhasil dihapus");
    } catch (err) {
      console.error("Gagal hapus foto:", err);
      toast.error("Gagal menghapus foto");
    } finally {
      setShowDeleteFotoModal(false);
      setSelectedFotoId(null);
    }
  };

  // 🧩 Submit update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append("_method", "PUT");
    Object.entries(form).forEach(([k, v]) => data.append(k, v ?? ""));
    fotoBaru.forEach((f) => data.append("foto[]", f));

    try {
      await api.post(`/berita-acara/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Berita acara berhasil diperbarui!");
      setFotoBaru([]);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error(err);
      toast.error("Gagal memperbarui berita acara");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onMouseDown={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ba-edit-modal-title"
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
        {/* Header (sticky) */}
        <div className="sticky top-0 z-10 bg-white border-b px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <FileText className="text-yellow-500" size={22} />
            <div>
              <h2
                id="ba-edit-modal-title"
                className="text-lg sm:text-2xl font-bold text-gray-800"
              >
                Edit Berita Acara
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Perbarui notulensi, tanggapan, dan dokumentasi kegiatan.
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
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-6 custom-scroll elegant-scroll">
          <form onSubmit={handleSubmit} className="space-y-6">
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
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5
                       focus:ring-2 focus:ring-blue-500 focus:outline-none
                       bg-white text-gray-800"
              />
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
                       bg-white text-gray-800"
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
                       bg-white text-gray-800"
              />
            </div>

            {/* FOTO LAMA */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Foto Dokumentasi Lama
              </label>
              {fotoLama.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  Belum ada foto dokumentasi.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {fotoLama.map((f) => (
                    <div
                      key={f.id_berita_acara_foto || f.id}
                      className="relative border rounded-lg overflow-hidden bg-white shadow-sm"
                    >
                      <img
                        src={f.url}
                        alt="Dokumentasi"
                        className="w-full h-32 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          confirmDeleteFoto(f.id_berita_acara_foto || f.id)
                        }
                        className="absolute top-2 right-2 bg-white/90 hover:bg-white text-red-600 rounded-full p-1 shadow"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* FOTO BARU */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tambah Foto Baru
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={openPicker}
                className={`rounded-xl border-2 border-dashed p-6 transition cursor-pointer
              ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 bg-gray-50"
              }`}
              >
                <div className="flex flex-col items-center gap-2 text-center select-none">
                  <UploadCloud size={28} className="text-gray-500" />
                  <p className="text-sm text-gray-600">
                    Seret & letakkan gambar di sini, atau{" "}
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
                Format gambar mengikuti pengaturan backend (JPEG/PNG, dsb).
              </p>
            </div>
          </form>
        </div>

        {/* Footer (sticky) */}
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
              onClick={() => {
                const formEl = panelRef.current?.querySelector("form");
                formEl?.dispatchEvent(
                  new Event("submit", { cancelable: true, bubbles: true })
                );
              }}
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg shadow disabled:opacity-50"
            >
              <Save size={18} />
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>

        {/* Modal kecil konfirmasi hapus foto */}
        {showDeleteFotoModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="text-yellow-500" size={28} />
                <h3 className="text-lg font-semibold text-gray-800">
                  Konfirmasi Hapus Foto
                </h3>
              </div>
              <p className="text-gray-600 mb-6">
                Apakah Anda yakin ingin menghapus foto ini?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteFotoModal(false)}
                  className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={handleDeleteFoto}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
