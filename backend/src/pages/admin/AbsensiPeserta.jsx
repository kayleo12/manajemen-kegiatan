import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/api";
import { motion } from "framer-motion";

export default function AbsensiPeserta() {
  const [kegiatan, setKegiatan] = useState([]);
  const [selectedKegiatan, setSelectedKegiatan] = useState(null);
  const [absensi, setAbsensi] = useState([]);
  const [loadingKegiatan, setLoadingKegiatan] = useState(true);
  const [loadingAbsensi, setLoadingAbsensi] = useState(false);
  const [filter, setFilter] = useState("sedang"); // hanya 2 opsi: sedang | selesai

  useEffect(() => {
    fetchKegiatan();
  }, []);

  // ✅ Ambil daftar kegiatan (BUKAN absensi)
  const fetchKegiatan = async () => {
    try {
      setLoadingKegiatan(true);
      const res = await api.get("/kegiatan");
      const raw = Array.isArray(res.data) ? res.data : res.data?.data ?? [];

      // normalisasi bentuk data kegiatan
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

      // hitung status
      const today0 = new Date();
      today0.setHours(0, 0, 0, 0);

      const withStatus = normalized.map((k) => {
        if (!k.tanggal_kegiatan) return { ...k, status: "-" };
        const tgl = new Date(k.tanggal_kegiatan);
        if (isNaN(tgl)) return { ...k, status: "-" };
        const tgl0 = new Date(tgl);
        tgl0.setHours(0, 0, 0, 0);

        let status = "Akan Datang";
        if (tgl0.getTime() === today0.getTime()) status = "Sedang Berlangsung";
        else if (tgl0.getTime() < today0.getTime()) status = "Selesai";
        return { ...k, status };
      });

      // hanya tampilkan Sedang Berlangsung & Selesai
      const onlyNeeded = withStatus.filter(
        (k) => k.status === "Sedang Berlangsung" || k.status === "Selesai"
      );

      // urutan: Sedang Berlangsung → Selesai (terbaru dulu)
      const ordered = [
        ...onlyNeeded.filter((k) => k.status === "Sedang Berlangsung"),
        ...onlyNeeded
          .filter((k) => k.status === "Selesai")
          .sort(
            (a, b) =>
              new Date(b.tanggal_kegiatan) - new Date(a.tanggal_kegiatan)
          ),
      ];

      setKegiatan(ordered);
    } catch (err) {
      console.error("Gagal memuat data kegiatan:", err);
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
      setAbsensi(list);
    } catch (err) {
      console.error("Gagal memuat absensi:", {
        status: err?.response?.status,
        data: err?.response?.data,
        url: err?.config?.url,
        method: err?.config?.method,
      });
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

  const badgeClass = (status) => {
    if (status === "Sedang Berlangsung") return "bg-blue-100 text-blue-700";
    if (status === "Selesai") return "bg-gray-100 text-gray-700";
    return "bg-gray-100 text-gray-600";
  };

  const filteredKegiatan = useMemo(() => {
    return kegiatan.filter((k) =>
      filter === "sedang"
        ? k.status === "Sedang Berlangsung"
        : k.status === "Selesai"
    );
  }, [kegiatan, filter]);

  const btnPrimary =
    "w-full py-2.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm transition";
  const btnOutline =
    "px-5 py-2.5 rounded-lg text-sm font-medium border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300 transition";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {selectedKegiatan
              ? "Daftar Absensi Peserta"
              : "Data Absensi Kegiatan"}
          </h1>
          {!selectedKegiatan && (
            <p className="text-gray-500 text-sm mt-1">
              Menampilkan kegiatan yang sedang berlangsung dan telah selesai.
            </p>
          )}
        </div>

        {!selectedKegiatan && (
          <div className="relative inline-block w-60">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="appearance-none w-full px-5 py-3 pr-10 border border-gray-300 rounded-xl text-gray-800 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200 cursor-pointer text-sm sm:text-base"
            >
              <option value="sedang">Sedang Berlangsung</option>
              <option value="selesai">Selesai</option>
            </select>
            {/* ikon panah dropdown */}
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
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
        )}
      </div>

      {/* LIST KEGIATAN */}
      {!selectedKegiatan ? (
        <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6">
          {loadingKegiatan ? (
            <p className="text-gray-500 text-center py-6">Memuat data…</p>
          ) : filteredKegiatan.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredKegiatan.map((k) => (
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
                  <span
                    className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full ${badgeClass(
                      k.status
                    )}`}
                  >
                    {k.status}
                  </span>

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
              Tidak ada data untuk ditampilkan.
            </p>
          )}
        </div>
      ) : (
        /* DETAIL ABSENSI */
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
