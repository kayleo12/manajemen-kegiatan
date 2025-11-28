import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/api";
import PublicLayout from "../../layouts/PublicLayout";
import {
  CalendarDays,
  MapPin,
  Clock,
  Building2,
  ImageOff,
  Lock,
} from "lucide-react";

export default function KegiatanDetail() {
  const { id } = useParams();
  const [kegiatan, setKegiatan] = useState(null);
  const BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchKegiatan = async () => {
      try {
        const res = await api.get(`/kegiatan/${id}`);
        setKegiatan(res.data);
      } catch (error) {
        console.error("Gagal memuat data kegiatan:", error);
      }
    };
    fetchKegiatan();
  }, [id]);

  // === Gabungkan tanggal + waktu menjadi Date lokal (WIB) ===
  const eventDateTime = useMemo(() => {
    if (!kegiatan?.tanggal) return null;
    const d = new Date(kegiatan.tanggal);
    if (Number.isNaN(d.getTime())) return null;

    let hh = 0,
      mm = 0;
    if (kegiatan.waktu) {
      const [h, m] = kegiatan.waktu.split(":");
      hh = parseInt(h ?? "0", 10) || 0;
      mm = parseInt(m ?? "0", 10) || 0;
    }
    d.setHours(hh, mm, 0, 0);
    return d;
  }, [kegiatan]);

  const now = new Date();
  const isAttendanceOpen = eventDateTime ? now >= eventDateTime : false;

  const bukaPadaText =
    eventDateTime &&
    eventDateTime.toLocaleString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB";

  if (!kegiatan)
    return (
      <PublicLayout>
        <div className="text-center py-16 text-gray-500 text-lg">
          Memuat data kegiatan...
        </div>
      </PublicLayout>
    );

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto mt-10 mb-16">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Poster */}
          <div className="relative w-full overflow-hidden rounded-t-2xl bg-gray-100 flex justify-center items-center">
            {kegiatan.poster ? (
              <img
                src={`${BASE_URL}/storage/${kegiatan.poster}`}
                alt={kegiatan.judul_kegiatan}
                className="w-full max-h-[400px] object-cover object-center block"
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-gray-500">
                <ImageOff size={70} className="mb-5 opacity-60" />
                <h1 className="text-3xl sm:text-4xl font-semibold text-gray-700 tracking-wide capitalize text-center">
                  {kegiatan.judul_kegiatan}
                </h1>
                <p className="mt-3 text-sm text-gray-500 italic">
                  (Tidak ada poster kegiatan)
                </p>
              </div>
            )}

            {/* Overlay gradient agar teks tetap terbaca */}
            {kegiatan.poster && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent pointer-events-none"></div>
            )}

            {/* Judul di atas poster */}
            {kegiatan.poster && (
              <h1 className="absolute bottom-6 left-8 right-8 text-white text-3xl sm:text-4xl font-bold drop-shadow-lg leading-snug">
                {kegiatan.judul_kegiatan}
              </h1>
            )}
          </div>

          {/* Konten */}
          <div className="p-8 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-6 mb-6">
              <div className="space-y-3 text-gray-700">
                <p className="flex items-center gap-2">
                  <CalendarDays size={18} className="text-blue-700" />
                  <span className="font-medium">
                    {new Date(kegiatan.tanggal).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </p>

                {kegiatan.waktu && (
                  <p className="flex items-center gap-2">
                    <Clock size={18} className="text-blue-700" />
                    <span>{kegiatan.waktu.substring(0, 5)} WIB</span>
                  </p>
                )}

                {kegiatan.lokasi && (
                  <p className="flex items-center gap-2">
                    <MapPin size={18} className="text-blue-700" />
                    <span>{kegiatan.lokasi}</span>
                  </p>
                )}

                {kegiatan.penyelenggara && (
                  <p className="flex items-center gap-2">
                    <Building2 size={18} className="text-blue-700" />
                    <span className="font-medium">
                      {kegiatan.penyelenggara}
                    </span>
                  </p>
                )}
              </div>

              {/* Status Absensi */}
              <div className="mt-6 sm:mt-0">
                {isAttendanceOpen ? (
                  <span className="inline-block px-3 py-1 text-sm rounded-full bg-green-100 text-green-700 border border-green-200">
                    Absensi dibuka
                  </span>
                ) : (
                  <span className="inline-block px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-700 border border-yellow-200">
                    Absensi belum dibuka
                    {bukaPadaText ? ` · ${bukaPadaText}` : ""}
                  </span>
                )}
              </div>
            </div>

            {/* Deskripsi */}
            <div className="text-gray-700 leading-relaxed whitespace-pre-line mb-10">
              {kegiatan.deskripsi || (
                <span className="italic text-gray-500">
                  Tidak ada deskripsi untuk kegiatan ini.
                </span>
              )}
            </div>

            {/* Tombol Aksi */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/"
                className="flex-1 text-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-all duration-200"
              >
                Kembali ke Daftar
              </Link>

              {isAttendanceOpen ? (
                <Link
                  to={`/absensi/${id}`}
                  className="flex-1 text-center bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                >
                  Isi Absensi
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  title={
                    bukaPadaText
                      ? `Absensi dibuka pada ${bukaPadaText}`
                      : "Absensi belum dibuka"
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-200 text-gray-500 font-semibold py-3 rounded-lg shadow-sm cursor-not-allowed border border-gray-300"
                >
                  <Lock size={18} />
                  Isi Absensi (Terkunci)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
