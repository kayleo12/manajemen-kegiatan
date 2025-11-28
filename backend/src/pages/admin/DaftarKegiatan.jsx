import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { toast } from "react-toastify";
import { Pencil, Trash2 } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

export default function DaftarKegiatan() {
  const [kegiatan, setKegiatan] = useState([]);
  const [filter, setFilter] = useState("semua");
  const navigate = useNavigate();

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const fetchKegiatan = async () => {
    try {
      const res = await api.get("/kegiatan");
      setKegiatan(res.data);
    } catch (error) {
      console.error("Gagal mengambil data kegiatan:", error);
      toast.error("Gagal memuat data kegiatan");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Apakah Anda yakin ingin menghapus kegiatan ini?"
    );
    if (!confirmDelete) return;

    try {
      await api.delete(`/kegiatan/${id}`);
      toast.success("Kegiatan berhasil dihapus!");
      setKegiatan(kegiatan.filter((item) => item.id_kegiatan !== id));
    } catch (error) {
      console.error("Gagal menghapus kegiatan:", error);
      toast.error("Gagal menghapus kegiatan");
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/kegiatan/edit/${id}`);
  };

  const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";
    const d = new Date(tanggal);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const formatWaktu = (waktu) => {
    if (!waktu) return "-";
    const cleanTime = waktu.length === 8 ? waktu.slice(0, 5) : waktu;
    return `${cleanTime}`;
  };

  // Tentukan status kegiatan
  const getStatusKegiatan = (tanggal) => {
    const today = new Date();
    const tglKegiatan = new Date(tanggal);
    if (tglKegiatan > today) return "belum";
    if (tglKegiatan.toDateString() === today.toDateString()) return "sedang";
    return "selesai";
  };

  // 🔹 Filter kegiatan — "semua" tetap tidak menampilkan yang selesai
  const filteredKegiatan = kegiatan.filter((item) => {
    const status = getStatusKegiatan(item.tanggal);
    if (filter === "semua") return status === "belum" || status === "sedang";
    if (filter === "belum") return status === "belum";
    if (filter === "sedang") return status === "sedang";
    return false;
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Daftar Kegiatan</h2>

        <div className="flex items-center gap-3">
          {/* Filter */}
          <div className="relative inline-block w-full sm:w-50">
            {" "}
            {/* ← lebih lebar */}
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="appearance-none w-full px-5 py-3.5 pr-14 border border-gray-300 rounded-xl text-gray-800 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200 cursor-pointer text-sm sm:text-base"
            >
              <option value="semua">Semua</option>
              <option value="belum">Belum Dimulai</option>
              <option value="sedang">Sedang Berlangsung</option>
            </select>
            {/* ikon panah dropdown */}
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5" /* ← ikon sedikit lebih besar */
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>

          {/* Tombol Tambah Kegiatan */}
          <button
            onClick={() => navigate("/admin/kegiatan/tambah")}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-md transition-all duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 3.75a.75.75 0 01.75.75v5.25h5.25a.75.75 0 010 1.5H10.75v5.25a.75.75 0 01-1.5 0V11.25H4a.75.75 0 010-1.5h5.25V4.5a.75.75 0 01.75-.75z"
                clipRule="evenodd"
              />
            </svg>
            Tambah Kegiatan
          </button>
        </div>
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm text-gray-700">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 w-12">
                No
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Judul
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 w-28">
                Tanggal
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Waktu
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 w-28">
                Lokasi
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Penyelenggara
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Status
              </th>
              <th className="px-4 py-3 text-center font-semibold text-gray-600 w-40">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredKegiatan.length > 0 ? (
              filteredKegiatan.map((item, i) => {
                const status = getStatusKegiatan(item.tanggal);
                return (
                  <tr
                    key={item.id_kegiatan}
                    className={`${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-blue-50 transition`}
                  >
                    <td className="px-4 py-3 border-t border-gray-200 text-gray-600">
                      {i + 1}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      {item.judul_kegiatan || "-"}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      {formatTanggal(item.tanggal)}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      {formatWaktu(item.waktu)}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      {item.lokasi || "-"}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      {item.penyelenggara || "-"}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200 capitalize">
                      {status === "belum" && (
                        <span className="text-yellow-600 font-medium">
                          Belum Dimulai
                        </span>
                      )}
                      {status === "sedang" && (
                        <span className="text-green-600 font-medium">
                          Sedang Berlangsung
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(item.id_kegiatan)}
                          className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-md transition shadow-sm"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id_kegiatan)}
                          className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md transition shadow-sm"
                        >
                          <Trash2 size={16} />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="8"
                  className="text-center py-6 text-gray-500 border-t"
                >
                  Tidak ada data kegiatan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="text-center text-gray-400 text-xs mt-8">
        © {new Date().getFullYear()} Diskominfosantik Provinsi Kalimantan Tengah
      </div>
    </div>
  );
}
