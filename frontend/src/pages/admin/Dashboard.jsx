import { useEffect, useState } from "react";
import api from "../../api/api";
import { Users, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [jumlahKegiatan, setJumlahKegiatan] = useState(0);
  const [pesertaHadir, setPesertaHadir] = useState(0);
  const [kegiatanTerbaru, setKegiatanTerbaru] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStatistik();
  }, []);

  // === Helper aman parsing tanggal ===
  const parseTanggal = (raw) => {
    if (!raw) return null;
    const s = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw;
    const d = new Date(s);
    return isNaN(d) ? null : d;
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

  const formatWaktu = (waktu) => {
    if (!waktu) return "";
    const [h, m] = waktu.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return waktu;
    const date = new Date();
    date.setHours(h, m);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const getStatus = (tanggal, waktu) => {
    const tgl = parseTanggal(tanggal);
    if (!tgl) return "-";

    const now = new Date();
    const start = new Date(tgl);
    if (waktu) {
      const [h, m] = waktu.split(":").map(Number);
      if (!isNaN(h) && !isNaN(m)) start.setHours(h, m, 0, 0);
    }
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

    if (now >= start && now <= end) return "Sedang Berlangsung";
    if (now < start) return "Akan Datang";
    return "Selesai";
  };

  const fetchStatistik = async () => {
    try {
      // === Ambil data kegiatan ===
      const resKegiatan = await api.get("/admin/kegiatan");
      const semuaKegiatan = (
        Array.isArray(resKegiatan.data)
          ? resKegiatan.data
          : resKegiatan.data?.data || []
      ).map((it) => ({
        id_kegiatan: it.id_kegiatan ?? it.id,
        judul:
          it.judul_kegiatan ?? it.nama_kegiatan ?? it.nama ?? "Tanpa Judul",
        tanggal: it.tanggal ?? it.tanggal_kegiatan ?? null,
        waktu: it.waktu ?? "",
        lokasi: it.lokasi ?? "—",
      }));

      const now = new Date();

      // === Filter kegiatan aktif (tidak lebih dari 24 jam yang lalu) ===
      const kegiatanAktif = semuaKegiatan.filter((item) => {
        const tgl = parseTanggal(item.tanggal);
        if (!tgl) return false;

        const start = new Date(tgl);
        if (item.waktu) {
          const [h, m] = item.waktu.split(":").map(Number);
          if (!isNaN(h) && !isNaN(m)) start.setHours(h, m, 0, 0);
        }

        // Kegiatan dianggap kadaluarsa jika sudah lewat 24 jam dari waktu mulai
        const batasAkhir = new Date(start.getTime() + 24 * 60 * 60 * 1000);
        return batasAkhir >= now;
      });

      setJumlahKegiatan(kegiatanAktif.length);

      // === Urutkan kegiatan aktif berdasarkan waktu terdekat ===
      const urut = [...kegiatanAktif].sort((a, b) => {
        const da = parseTanggal(a.tanggal);
        const db = parseTanggal(b.tanggal);
        if (!da || !db) return 0;
        if (a.waktu && b.waktu) {
          const [ha, ma] = a.waktu.split(":").map(Number);
          const [hb, mb] = b.waktu.split(":").map(Number);
          da.setHours(ha, ma, 0, 0);
          db.setHours(hb, mb, 0, 0);
        }
        return da - db;
      });

      setKegiatanTerbaru(urut.slice(0, 4));

      // === Hitung peserta hadir hari ini ===
      try {
        const resAbsensi = await api.get("/absensi");
        const list = Array.isArray(resAbsensi.data)
          ? resAbsensi.data
          : resAbsensi.data?.data || [];

        const hariIni = new Date();
        hariIni.setHours(0, 0, 0, 0);

        const pesertaHariIni = list.filter((p) => {
          if (!p.waktu_absen) return false;
          const tgl = new Date(p.waktu_absen);
          if (isNaN(tgl)) return false;
          tgl.setHours(0, 0, 0, 0);
          return tgl.getTime() === hariIni.getTime();
        });

        setPesertaHadir(pesertaHariIni.length);
      } catch (err) {
        console.error("Gagal memuat absensi:", err);
        setPesertaHadir(0);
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
      </div>

      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Jumlah Kegiatan Aktif */}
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

        {/* Peserta Hadir Hari Ini */}
        <div className="bg-white shadow-md rounded-xl p-5 flex items-center gap-4 border border-gray-100 hover:shadow-lg transition">
          <div className="p-3 bg-green-100 rounded-full">
            <Users className="text-green-600" size={28} />
          </div>
          <div>
            <h2 className="text-gray-500 text-sm">Peserta Hadir Hari Ini</h2>
            <p className="text-2xl font-semibold text-gray-800">
              {pesertaHadir}
            </p>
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
            {kegiatanTerbaru.map((item) => {
              const status = getStatus(item.tanggal, item.waktu);
              return (
                <div
                  key={item.id_kegiatan}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                >
                  <h3 className="font-semibold text-gray-800">{item.judul}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatTanggal(item.tanggal)}{" "}
                    {item.waktu && `• ${formatWaktu(item.waktu)}`} •{" "}
                    {item.lokasi || "—"}
                  </p>
                  <span
                    className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full ${
                      status === "Sedang Berlangsung"
                        ? "bg-blue-100 text-blue-700"
                        : status === "Akan Datang"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-6">
            Tidak ada kegiatan dalam 24 jam terakhir atau yang akan datang.
          </p>
        )}
      </div>
    </div>
  );
}
