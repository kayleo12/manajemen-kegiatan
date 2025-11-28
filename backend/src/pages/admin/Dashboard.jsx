import { useEffect, useState } from "react";
import api from "../../api/api";
import { Users, Calendar, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [jumlahKegiatan, setJumlahKegiatan] = useState(0);
  const [jumlahPeserta, setJumlahPeserta] = useState(0);
  const [kegiatanTerbaru, setKegiatanTerbaru] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStatistik();
  }, []);

  // --- Helper aman untuk parsing tanggal ---
  const parseTanggal = (raw) => {
    if (!raw) return null;
    // jika string hanya 'YYYY-MM-DD', tambahkan 'T00:00:00' agar konsisten
    const s = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw;
    const d = new Date(s);
    return isNaN(d) ? null : d;
  };

  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const formatTanggal = (tanggal) => {
    const d = parseTanggal(tanggal);
    if (!d) return "-";
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getStatus = (tanggal) => {
    const tgl = parseTanggal(tanggal);
    if (!tgl) return "-";
    const today0 = startOfToday();
    const tgl0 = new Date(tgl);
    tgl0.setHours(0, 0, 0, 0);

    if (tgl0.getTime() === today0.getTime()) return "Sedang Berlangsung";
    return tgl0 > today0 ? "Akan Datang" : "Selesai";
  };

  const fetchStatistik = async () => {
    try {
      const resKegiatan = await api.get("/kegiatan");
      // Normalisasi: dukung variasi nama field dari backend
      const semuaKegiatan = (
        Array.isArray(resKegiatan.data)
          ? resKegiatan.data
          : resKegiatan.data?.data || []
      ).map((it) => ({
        id_kegiatan: it.id_kegiatan ?? it.id,
        judul:
          it.judul_kegiatan ?? it.nama_kegiatan ?? it.nama ?? "Tanpa Judul",
        tanggal: it.tanggal ?? it.tanggal_kegiatan ?? null,
        lokasi: it.lokasi ?? "—",
      }));

      const today0 = startOfToday();

      // Ambil kegiatan dengan tanggal >= awal hari ini (termasuk "sedang")
      const kegiatanBelumSelesai = semuaKegiatan.filter((item) => {
        const d = parseTanggal(item.tanggal);
        if (!d) return false;
        const d0 = new Date(d);
        d0.setHours(0, 0, 0, 0);
        return d0.getTime() >= today0.getTime();
      });

      setJumlahKegiatan(kegiatanBelumSelesai.length);

      // Urutkan terdekat (tanggal naik)
      const urut = [...kegiatanBelumSelesai].sort((a, b) => {
        const da = parseTanggal(a.tanggal);
        const db = parseTanggal(b.tanggal);
        return (da?.getTime() || 0) - (db?.getTime() || 0);
      });

      // Ambil 4 terdekat
      setKegiatanTerbaru(urut.slice(0, 4));

      // (Opsional) total peserta; jika endpoint GET /absensi tidak tersedia, akan 0
      try {
        const resPeserta = await api.get("/absensi");
        const list = Array.isArray(resPeserta.data)
          ? resPeserta.data
          : resPeserta.data?.data || [];
        setJumlahPeserta(list.length);
      } catch {
        setJumlahPeserta(0);
      }
    } catch (error) {
      console.error("Gagal memuat data dashboard:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Admin</h1>
        <p className="text-gray-500 text-sm mt-2 sm:mt-0">
          Ringkasan aktivitas dan data terbaru sistem.
        </p>
      </div>

      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white shadow-md rounded-xl p-5 flex items-center gap-4 border border-gray-100 hover:shadow-lg transition">
          <div className="p-3 bg-blue-100 rounded-full">
            <Calendar className="text-blue-600" size={28} />
          </div>
          <div>
            <h2 className="text-gray-500 text-sm">Jumlah Kegiatan Aktif</h2>
            <p className="text-2xl font-semibold text-gray-800">
              {jumlahKegiatan}
            </p>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-xl p-5 flex items-center gap-4 border border-gray-100 hover:shadow-lg transition">
          <div className="p-3 bg-green-100 rounded-full">
            <Users className="text-green-600" size={28} />
          </div>
          <div>
            <h2 className="text-gray-500 text-sm">Total Peserta</h2>
            <p className="text-2xl font-semibold text-gray-800">
              {jumlahPeserta}
            </p>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-xl p-5 flex items-center gap-4 border border-gray-100 hover:shadow-lg transition">
          <div className="p-3 bg-yellow-100 rounded-full">
            <Activity className="text-yellow-600" size={28} />
          </div>
          <div>
            <h2 className="text-gray-500 text-sm">Aktivitas Sistem</h2>
            <p className="text-2xl font-semibold text-gray-800">Normal</p>
          </div>
        </div>
      </div>

      {/* Kegiatan Terbaru */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-700">
            Kegiatan Terbaru
          </h2>
        </div>

        {kegiatanTerbaru.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {kegiatanTerbaru.map((item) => (
              <div
                key={item.id_kegiatan}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
              >
                <h3 className="font-semibold text-gray-800">{item.judul}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {formatTanggal(item.tanggal)} • {item.lokasi || "—"}
                </p>
                <span
                  className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full ${
                    getStatus(item.tanggal) === "Sedang Berlangsung"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {getStatus(item.tanggal)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-6">
            Tidak ada kegiatan yang sedang berlangsung atau akan datang.
          </p>
        )}
      </div>
    </div>
  );
}
