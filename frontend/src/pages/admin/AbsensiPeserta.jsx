import React, { useEffect, useState } from "react";
import api from "../../api/api";
import { motion } from "framer-motion";

export default function AbsensiPeserta() {
  const [kegiatan, setKegiatan] = useState([]);
  const [selectedKegiatan, setSelectedKegiatan] = useState(null);
  const [absensi, setAbsensi] = useState([]);
  const [loadingKegiatan, setLoadingKegiatan] = useState(true);
  const [loadingAbsensi, setLoadingAbsensi] = useState(false);

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const fetchKegiatan = async () => {
    try {
      setLoadingKegiatan(true);
      const res = await api.get("/admin/kegiatan");
      const raw = Array.isArray(res.data) ? res.data : res.data?.data ?? [];

      const normalized = raw.map((item) => ({
        id_kegiatan: item.id_kegiatan ?? item.id ?? Math.random(),
        nama_kegiatan:
          item.nama_kegiatan ??
          item.judul_kegiatan ??
          item.nama ??
          "Tanpa Judul",
        tanggal_kegiatan: item.tanggal_kegiatan ?? item.tanggal,
        lokasi: item.lokasi ?? "—",
      }));

      const today0 = new Date();
      today0.setHours(0, 0, 0, 0);

      const sedangBerlangsung = normalized.filter((k) => {
        if (!k.tanggal_kegiatan) return false;
        const tgl = new Date(k.tanggal_kegiatan);
        if (isNaN(tgl)) return false;
        const tgl0 = new Date(tgl);
        tgl0.setHours(0, 0, 0, 0);
        return tgl0.getTime() === today0.getTime();
      });

      setKegiatan(sedangBerlangsung);
    } catch (err) {
      console.error("Gagal memuat kegiatan:", err);
      setKegiatan([]);
    } finally {
      setLoadingKegiatan(false);
    }
  };

  const lihatPeserta = async (id_kegiatan) => {
    try {
      setLoadingAbsensi(true);
      setSelectedKegiatan(id_kegiatan);
      const res = await api.get(`/absensi/kegiatan/${id_kegiatan}`);
      const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];

      // Urutkan dari waktu absen paling awal
      const sorted = [...list].sort((a, b) => {
        const t1 = new Date(a.waktu_absen).getTime();
        const t2 = new Date(b.waktu_absen).getTime();
        return t1 - t2; // ascending
      });

      setAbsensi(sorted);
    } catch (err) {
      console.error("Gagal memuat absensi:", err);
      setAbsensi([]);
    } finally {
      setLoadingAbsensi(false);
    }
  };

  const kembali = () => {
    setSelectedKegiatan(null);
    setAbsensi([]);
  };

  const formatTanggal = (tgl) =>
    tgl
      ? new Date(tgl).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "—";

  const btnPrimary =
    "w-full py-2.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm transition";
  const btnOutline =
    "px-5 py-2.5 rounded-lg text-sm font-medium border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300 transition";

  return (
    <div className="space-y-6">
      {!selectedKegiatan ? (
        <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {selectedKegiatan
              ? "Daftar Absensi Peserta"
              : "Absensi Kegiatan Sedang Berlangsung"}
          </h2>
          <br />
          {loadingKegiatan ? (
            <p className="text-gray-500 text-center py-6">Memuat data…</p>
          ) : kegiatan.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kegiatan.map((k) => (
                <motion.div
                  key={k.id_kegiatan}
                  whileHover={{ scale: 1.01 }}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                >
                  <h3 className="font-semibold text-gray-800 line-clamp-2">
                    {k.nama_kegiatan}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatTanggal(k.tanggal_kegiatan)} • {k.lokasi}
                  </p>

                  <div className="mt-4">
                    <button
                      onClick={() => lihatPeserta(k.id_kegiatan)}
                      className={btnPrimary}
                    >
                      Lihat Daftar Peserta
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-6">
              Tidak ada kegiatan yang sedang berlangsung.
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">
              Daftar Absensi Peserta
            </h2>
            <button onClick={kembali} className={btnOutline}>
              Kembali
            </button>
          </div>

          {loadingAbsensi ? (
            <p className="text-gray-500 text-center py-6">Memuat absensi…</p>
          ) : absensi.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm border border-gray-200 rounded-lg">
                <thead className="bg-blue-200">
                  <tr className="text-left text-gray-700">
                    <th className="px-4 py-2 border">Nama</th>
                    <th className="px-4 py-2 border">OPD</th>
                    <th className="px-4 py-2 border">Jabatan</th>
                    <th className="px-4 py-2 border">Nomor Telepon</th>
                    <th className="px-4 py-2 border">Waktu Absen</th>
                  </tr>
                </thead>
                <tbody>
                  {absensi.map((a) => (
                    <tr
                      key={a.id_absensi ?? `${a.nama}-${a.waktu_absen}`}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-2 border text-gray-800">
                        {a.nama ?? "—"}
                      </td>
                      <td className="px-4 py-2 border text-gray-800">
                        {a.opd ?? "—"}
                      </td>
                      <td className="px-4 py-2 border text-gray-800">
                        {a.jabatan ?? "—"}
                      </td>
                      <td className="px-4 py-2 border text-gray-800">
                        {a.nomor_telepon ?? "—"}
                      </td>
                      <td className="px-4 py-2 border text-gray-800">
                        {a.waktu_absen
                          ? new Date(a.waktu_absen).toLocaleString("id-ID")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-6">
              Belum ada peserta yang melakukan absensi.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
