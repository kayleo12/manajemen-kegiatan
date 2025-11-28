import { useEffect, useState } from "react";
import api from "../../api/api";
import { toast } from "react-toastify";
import { Pencil, Trash2, X, Search, Eye } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import KegiatanFormModal from "./KegiatanFormModal";
import KegiatanDetailModal from "./KegiatanDetailModal";
import KegiatanEditModal from "./KegiatanEditModal";

export default function DaftarKegiatan() {
  const [kegiatan, setKegiatan] = useState([]);
  const [filter, setFilter] = useState("semua");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [publishingId, setPublishingId] = useState(null);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);

  const [selectedId, setSelectedId] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEditId, setSelectedEditId] = useState(null);

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const fetchKegiatan = async () => {
    try {
      const res = await api.get("/admin/kegiatan");
      setKegiatan(res.data || []);
    } catch (error) {
      console.error("Gagal mengambil data kegiatan:", error);
      toast.error("Gagal memuat data kegiatan");
    }
  };

  const confirmDelete = (id) => {
    setSelectedId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await api.delete(`/kegiatan/${selectedId}`);
      toast.success("Kegiatan berhasil dihapus!");
      setKegiatan((prev) => prev.filter((it) => it.id_kegiatan !== selectedId));
    } catch (error) {
      console.error("Gagal menghapus kegiatan:", error);
      toast.error("Gagal menghapus kegiatan");
    } finally {
      setShowModal(false);
      setSelectedId(null);
    }
  };

  const handleEdit = (id) => {
    setSelectedEditId(id);
    setShowEditModal(true);
  };

  const handleDetail = (item) => {
    setSelectedDetail(item);
    setShowDetailModal(true);
  };

  const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";
    const d = new Date(tanggal);
    if (Number.isNaN(d.getTime())) return "-";
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const formatWaktu = (waktu) => {
    if (!waktu) return "-";
    const [h, m] = waktu.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return waktu;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  const getStatusKegiatan = (tanggal, waktu) => {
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
  };

  const isPublished = (item) => item?.is_published === "Publish";

  const setItemPublishLocal = (id, publish) => {
    setKegiatan((prev) =>
      prev.map((it) =>
        it.id_kegiatan === id
          ? { ...it, is_published: publish ? "Publish" : "Private" }
          : it
      )
    );
  };

  const handleTogglePublish = async (item) => {
    const id = item.id_kegiatan;
    const nextEnum = isPublished(item) ? "Private" : "Publish";

    setPublishingId(id);
    setItemPublishLocal(id, nextEnum === "Publish");

    try {
      const fd = new FormData();
      fd.append("is_published", nextEnum);
      fd.append("_method", "PUT");

      await api.post(`/kegiatan/${id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(
        nextEnum === "Publish"
          ? "Kegiatan dipublish."
          : "Kegiatan di-set private."
      );

      await fetchKegiatan();
    } catch (err) {
      setItemPublishLocal(id, !(nextEnum === "Publish"));
      console.error("Gagal toggle publish:", err);
      toast.error("Gagal mengubah status publish.");
    } finally {
      setPublishingId(null);
    }
  };

  // Filter + cari
  const filteredKegiatan = kegiatan.filter((item) => {
    const status = getStatusKegiatan(item.tanggal, item.waktu);

    let statusOK = true;
    if (filter === "semua")
      statusOK = status === "belum" || status === "sedang";
    else if (filter === "belum") statusOK = status === "belum";
    else if (filter === "sedang") statusOK = status === "sedang";

    if (!statusOK) return false;

    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;

    const combinedText = [
      item.judul_kegiatan || "",
      item.lokasi || "",
      item.penyelenggara || "",
    ]
      .join(" ")
      .toLowerCase();

    return combinedText.includes(keyword);
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Daftar Kegiatan</h2>
        <div className="flex items-center gap-3 flex-wrap justify-end w-full sm:w-auto">
          {/* Input Cari Kegiatan */}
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
              placeholder="     Cari kegiatan"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300
               text-sm sm:text-base text-gray-800 bg-white shadow-sm
               focus:outline-none focus:ring-2 focus:ring-blue-400
               focus:border-blue-400 transition-all placeholder:text-gray-400"
            />
          </div>

          {/* Filter waktu */}
          <div className="relative inline-block w-full sm:w-48">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="appearance-none w-full px-5 py-3.5 pr-14 border border-gray-300 rounded-xl text-gray-800 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200 cursor-pointer text-sm sm:text-base"
            >
              <option value="semua">Semua</option>
              <option value="belum">Belum Dimulai</option>
              <option value="sedang">Sedang Berlangsung</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
              <ChevronDownIcon />
            </div>
          </div>

          {/* Tombol Tambah */}
          <button
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-md transition-all duration-200"
          >
            <PlusIcon />
            Tambah Kegiatan
          </button>

          {showFormModal && (
            <KegiatanFormModal
              onClose={() => setShowFormModal(false)}
              onSuccess={fetchKegiatan}
            />
          )}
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
              <th className="px-4 py-3 text-left font-semibold text-gray-600 w-28">
                Publik
              </th>
              <th className="px-4 py-3 text-center font-semibold text-gray-600 w-40">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredKegiatan.length > 0 ? (
              filteredKegiatan.map((item, i) => {
                const status = getStatusKegiatan(item.tanggal, item.waktu);
                const pub = isPublished(item);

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
                    <td className="px-4 py-3 border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        {status === "belum" && (
                          <span className="text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-md text-xs font-medium">
                            Belum Dimulai
                          </span>
                        )}
                        {status === "sedang" && (
                          <span className="text-green-700 bg-green-100 px-2 py-0.5 rounded-md text-xs font-medium">
                            Sedang Berlangsung
                          </span>
                        )}
                        {status === "selesai" && (
                          <span className="text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md text-xs font-medium">
                            Selesai
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      <PublishSwitch
                        checked={pub}
                        disabled={publishingId === item.id_kegiatan}
                        onChange={() => handleTogglePublish(item)}
                      />
                    </td>
                    <td className="px-4 py-3 border-t border-gray-200">
                      <div className="flex items-center justify-center gap-2">
                        {/* Detail */}
                        <button
                          onClick={() => handleDetail(item)}
                          className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md transition shadow-sm text-sm"
                          title="Lihat detail kegiatan"
                        >
                          <Eye size={16} />
                          <span className="hidden sm:inline">Detail</span>
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => handleEdit(item.id_kegiatan)}
                          className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-md transition shadow-sm"
                        >
                          <Pencil size={16} />
                          <span className="hidden sm:inline">Edit</span>
                        </button>

                        {/* Hapus */}
                        <button
                          onClick={() => confirmDelete(item.id_kegiatan)}
                          className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md transition shadow-sm"
                        >
                          <Trash2 size={16} />
                          <span className="hidden sm:inline">Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="9"
                  className="text-center py-6 text-gray-500 border-t"
                >
                  Tidak ada data kegiatan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
              Apakah Anda yakin ingin menghapus kegiatan ini?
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

      {/* Footer kecil */}
      <div className="text-center text-gray-400 text-xs mt-8">
        © {new Date().getFullYear()} Diskominfosantik Provinsi Kalimantan Tengah
      </div>

      {/* Modal Detail Kegiatan */}
      {showDetailModal && selectedDetail && (
        <KegiatanDetailModal
          kegiatan={selectedDetail}
          status={getStatusKegiatan(
            selectedDetail.tanggal,
            selectedDetail.waktu
          )}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedDetail(null);
          }}
        />
      )}

      {/* Modal Edit Kegiatan */}
      {showEditModal && selectedEditId && (
        <KegiatanEditModal
          kegiatanId={selectedEditId}
          onClose={() => {
            setShowEditModal(false);
            setSelectedEditId(null);
          }}
          onSuccess={fetchKegiatan}
        />
      )}
    </div>
  );
}

/* ==== Komponen Kecil ==== */

function PublishSwitch({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
      } ${checked ? "bg-blue-600" : "bg-gray-300"}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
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
  );
}
