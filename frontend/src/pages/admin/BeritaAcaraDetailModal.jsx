// src/pages/admin/BeritaAcaraDetailModal.jsx

import { useEffect, useRef, useState } from "react";
import { X, FileText, FileDown, ArrowLeft } from "lucide-react";
import api from "../../api/api";

export default function BeritaAcaraDetailModal({ id, onClose }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // ========= Load detail BA =========
  useEffect(() => {
    if (!id) return;

    setLoading(true);
    setError("");
    api
      .get(`/berita-acara/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error(err);
        setError("Gagal memuat data berita acara.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleExportPdf = async () => {
    if (!id) return;
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/berita-acara/${id}/export-pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/pdf",
          },
        }
      );

      if (!response.ok) throw new Error("Gagal export PDF");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Berita_Acara_${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Gagal export PDF");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onMouseDown={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ba-detail-modal-title"
    >
      <div
        ref={panelRef}
        onMouseDown={(e) => e.stopPropagation()}
        className="
          relative z-50
          w-full sm:max-w-5xl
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
            <FileText className="text-blue-600" size={22} />
            <div>
              <h2
                id="ba-detail-modal-title"
                className="text-lg sm:text-2xl font-bold text-gray-800"
              >
                Detail Berita Acara
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                {data?.created_at
                  ? `Dibuat pada ${new Date(data.created_at).toLocaleDateString(
                      "id-ID"
                    )}`
                  : "Informasi detail berita acara"}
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
          {loading && (
            <div className="text-center py-10 text-gray-500 text-sm">
              Memuat data berita acara...
            </div>
          )}

          {!loading && error && (
            <div className="text-center text-red-600 font-medium py-10">
              {error}
            </div>
          )}

          {!loading && !error && !data && (
            <div className="text-center text-gray-500 py-10">
              Data berita acara tidak ditemukan.
            </div>
          )}

          {!loading && !error && data && (
            <>
              {/* Informasi Kegiatan */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  Informasi Kegiatan
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 text-gray-700 text-sm">
                  <p>
                    <span className="font-medium">Judul:</span>{" "}
                    {data.kegiatan?.judul_kegiatan || "-"}
                  </p>
                  <p>
                    <span className="font-medium">Tanggal:</span>{" "}
                    {data.kegiatan?.tanggal
                      ? new Date(data.kegiatan.tanggal).toLocaleDateString(
                          "id-ID"
                        )
                      : "-"}
                  </p>
                  <p>
                    <span className="font-medium">Lokasi:</span>{" "}
                    {data.kegiatan?.lokasi || "-"}
                  </p>
                  <p>
                    <span className="font-medium">Penyelenggara:</span>{" "}
                    {data.kegiatan?.penyelenggara || "-"}
                  </p>
                </div>
              </div>

              {/* Notulensi */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Notulensi
                </h3>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 leading-relaxed whitespace-pre-line text-sm">
                  {data.notulensi || "Belum ada notulensi."}
                </div>
              </div>

              {/* Tanggapan */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Tanggapan
                </h3>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 leading-relaxed whitespace-pre-line text-sm">
                  {data.tanggapan || "Belum ada tanggapan."}
                </div>
              </div>

              {/* Daftar Absensi */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Daftar Absensi
                </h3>
                {data.absensi && data.absensi.length > 0 ? (
                  <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="min-w-full text-sm border-collapse">
                      <thead className="bg-blue-50">
                        <tr className="text-left text-gray-700">
                          <th className="px-4 py-2 border-b border-gray-200">
                            Nama
                          </th>
                          <th className="px-4 py-2 border-b border-gray-200">
                            OPD
                          </th>
                          <th className="px-4 py-2 border-b border-gray-200">
                            Jabatan
                          </th>
                          <th className="px-4 py-2 border-b border-gray-200">
                            Nomor Telepon
                          </th>
                          <th className="px-4 py-2 border-b border-gray-200 text-center">
                            Tanda Tangan
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.absensi.map((a) => (
                          <tr
                            key={a.id_absensi}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-2 border-t border-gray-200 text-gray-800">
                              {a.nama ?? "—"}
                            </td>
                            <td className="px-4 py-2 border-t border-gray-200 text-gray-800">
                              {a.opd ?? "—"}
                            </td>
                            <td className="px-4 py-2 border-t border-gray-200 text-gray-800">
                              {a.jabatan ?? "—"}
                            </td>
                            <td className="px-4 py-2 border-t border-gray-200 text-gray-800">
                              {a.nomor_telepon ?? "—"}
                            </td>
                            <td className="px-4 py-2 border-t border-gray-200 text-center">
                              {a.tanda_tangan ? (
                                <img
                                  src={`http://127.0.0.1:8000/storage/${a.tanda_tangan}`}
                                  alt="Tanda Tangan"
                                  className="max-h-6 w-auto mx-auto object-contain border border-gray-300 rounded-sm bg-white p-0.5 shadow-sm"
                                />
                              ) : (
                                <span className="text-gray-400 text-xs">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">
                    Belum ada data absensi.
                  </p>
                )}
              </div>

              {/* Dokumentasi Foto */}
              {data.foto?.length > 0 && (
                <div className="pb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Dokumentasi Kegiatan
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {data.foto.map((f) => (
                      <div
                        key={f.id}
                        className="border rounded-lg overflow-hidden shadow-sm bg-white"
                      >
                        <img
                          src={`http://127.0.0.1:8000/storage/${f.file_path}`}
                          alt={f.keterangan || "Foto dokumentasi"}
                          className="w-full h-40 object-cover"
                        />
                        {f.keterangan && (
                          <p className="text-xs text-gray-600 p-2">
                            {f.keterangan}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer (sticky) */}
        <div className="sticky bottom-0 z-10 bg-white border-t px-4 sm:px-6 py-3">
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-between sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition"
            >
              Tutup
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={!data}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow disabled:opacity-50"
            >
              <FileDown size={18} /> Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
