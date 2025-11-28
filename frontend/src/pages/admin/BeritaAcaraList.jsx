// src/pages/admin/BeritaAcaraList.jsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Trash2, FileText, PlusCircle, X, Search } from "lucide-react";
import api from "../../api/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BeritaAcaraFormModal from "./BeritaAcaraFormModal";
import BeritaAcaraEditModal from "./BeritaAcaraEditModal";
import BeritaAcaraDetailModal from "./BeritaAcaraDetailModal";

// Helper format tanggal (pakai waktu jika tersedia)
function formatTanggalKegiatan(item) {
  const tgl =
    item?.kegiatan?.tanggal ?? item?.tanggal_kegiatan ?? item?.tanggal ?? null;
  const waktu =
    item?.kegiatan?.waktu ?? item?.waktu_kegiatan ?? item?.waktu ?? null;

  if (!tgl) return "-";
  try {
    const d = new Date(tgl);
    const tanggal = d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const jam = waktu ? `${String(waktu).substring(0, 5)} WIB` : "";
    return jam ? `${tanggal} · ${jam}` : tanggal;
  } catch {
    return tgl;
  }
}

// Ambil kunci bulan "YYYY-MM" dari item
function monthKeyFromItem(item) {
  const tglRaw =
    item?.kegiatan?.tanggal ?? item?.tanggal_kegiatan ?? item?.tanggal ?? null;
  if (!tglRaw) return "";
  const d = new Date(tglRaw);
  if (isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export default function BeritaAcaraList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(""); // "YYYY-MM"
  const [search, setSearch] = useState(""); // 🔍 cari berita acara
  const [showFormModal, setShowFormModal] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailId, setDetailId] = useState(null);

  const navigate = useNavigate();

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await api.get("/berita-acara");
      setList(res.data || []);
    } catch (err) {
      console.error("Gagal memuat data berita acara:", err);
      toast.error("Gagal memuat data berita acara");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const confirmDelete = (id) => {
    setSelectedId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await api.delete(`/berita-acara/${selectedId}`);
      setList((prev) =>
        prev.filter((item) => item.id_berita_acara !== selectedId)
      );
      toast.success("Berita acara berhasil dihapus!");
    } catch (error) {
      console.error("Gagal menghapus berita acara:", error);
      toast.error("Gagal menghapus berita acara");
    } finally {
      setShowModal(false);
      setSelectedId(null);
    }
  };

  const handleDetail = (id) => {
    setDetailId(id);
    setShowDetailModal(true);
  };

  // Edit sekarang buka modal
  const handleEdit = (id) => {
    setEditId(id);
    setShowEditModal(true);
  };

  // Filter list berdasarkan bulan + kata kunci
  const filteredList = (
    selectedMonth === ""
      ? list
      : list.filter((it) => monthKeyFromItem(it) === selectedMonth)
  ).filter((item) => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;

    const combinedText = [
      item.kegiatan?.judul_kegiatan || "",
      item.kegiatan?.penyelenggara || "",
      item.notulis || "",
    ]
      .join(" ")
      .toLowerCase();

    return combinedText.includes(keyword);
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-6 sm:gap-4">
        <h2 className="text-2xl font-bold text-gray-800">
          Daftar Berita Acara
        </h2>

        <div className="flex items-end gap-3 w-full sm:w-auto">
          {/* Input Cari Berita Acara */}
          <div className="relative w-full sm:w-64">
            {search.length === 0 && (
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
                <Search size={16} />
              </span>
            )}

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="     Cari berita acara"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300
                text-sm sm:text-base text-gray-800 bg-white shadow-sm
                focus:outline-none focus:ring-2 focus:ring-blue-400
                focus:border-blue-400 transition-all placeholder:text-gray-400"
            />
          </div>

          {/* Filter Bulan & Tahun */}
          <div className="flex flex-col">
            <div className="relative w-full">
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full
                  text-gray-700 shadow-sm focus:outline-none focus:ring-2
                  focus:ring-blue-600 transition pr-10"
                placeholder="Pilih bulan"
              />
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 
                    2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>

          {/* Tombol Tambah (buka modal) */}
          <button
            type="button"
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 
              text-white px-4 py-2 rounded-xl shadow-md transition-all duration-200"
          >
            <PlusCircle size={18} />
            Tambah Berita Acara
          </button>
        </div>
      </div>

      {/* Tabel */}
      {loading ? (
        <p className="text-gray-600 text-center py-6">Memuat data...</p>
      ) : filteredList.length === 0 ? (
        <p className="text-gray-600 text-center py-6">
          {selectedMonth
            ? "Tidak ada berita acara pada bulan yang dipilih."
            : "Belum ada berita acara yang tersimpan."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm text-gray-700">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 w-12">
                  No
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 w-64">
                  Judul Kegiatan
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 w-32">
                  Tanggal Kegiatan
                </th>
                {/* Penyelenggara */}
                <th className="px-4 py-3 text-left font-semibold text-gray-600 w-40">
                  Penyelenggara
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 w-48">
                  Notulis
                </th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600 w-40">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((item, i) => (
                <tr
                  key={item.id_berita_acara}
                  className={`${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-blue-50 transition`}
                >
                  <td className="px-4 py-3 border-t border-gray-200 text-gray-600">
                    {i + 1}
                  </td>
                  <td className="px-4 py-3 border-t border-gray-200 w-64">
                    {item.kegiatan?.judul_kegiatan || "-"}
                  </td>
                  <td className="px-4 py-3 border-t border-gray-200 w-32 whitespace-nowrap">
                    {formatTanggalKegiatan(item)}
                  </td>
                  {/* Penyelenggara */}
                  <td className="px-4 py-3 border-t border-gray-200 w-40">
                    {item.kegiatan?.penyelenggara || "-"}
                  </td>
                  <td className="px-4 py-3 border-t border-gray-200">
                    {item.notulis || "-"}
                  </td>
                  <td className="px-4 py-3 border-t border-gray-200">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleDetail(item.id_berita_acara)}
                        className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md transition shadow-sm text-sm"
                      >
                        <FileText size={16} /> Detail
                      </button>

                      <button
                        onClick={() => handleEdit(item.id_berita_acara)}
                        className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-md transition shadow-sm text-sm"
                      >
                        <Pencil size={16} /> Edit
                      </button>

                      <button
                        onClick={() => confirmDelete(item.id_berita_acara)}
                        className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md transition shadow-sm text-sm"
                      >
                        <Trash2 size={16} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-[90%] max-w-md relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Konfirmasi Hapus
            </h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus berita acara ini?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Berita Acara */}
      {showFormModal && (
        <BeritaAcaraFormModal
          onClose={() => setShowFormModal(false)}
          onSuccess={fetchList}
        />
      )}

      {/* Modal Detail Berita Acara */}
      {showDetailModal && detailId && (
        <BeritaAcaraDetailModal
          id={detailId}
          onClose={() => {
            setShowDetailModal(false);
            setDetailId(null);
          }}
        />
      )}

      {/* Modal Edit Berita Acara */}
      {showEditModal && editId && (
        <BeritaAcaraEditModal
          id={editId}
          onClose={() => {
            setShowEditModal(false);
            setEditId(null);
          }}
          onSuccess={fetchList}
        />
      )}

      <div className="text-center text-gray-400 text-xs mt-8">
        © {new Date().getFullYear()} Diskominfosantik Provinsi Kalimantan Tengah
      </div>
    </div>
  );
}
