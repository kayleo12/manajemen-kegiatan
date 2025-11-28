import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/api";
import PublicLayout from "../../layouts/PublicLayout";
import { CalendarDays, MapPin, Clock, Building2 } from "lucide-react";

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
          <div className="relative w-full overflow-hidden rounded-t-2xl">
            <img
              src={
                kegiatan.poster
                  ? `${BASE_URL}/storage/${kegiatan.poster}`
                  : "https://via.placeholder.com/1200x500?text=Poster+Kegiatan"
              }
              alt={kegiatan.judul_kegiatan}
              className="w-full max-h-[400px] object-cover object-center block"
            />

            {/* Overlay gradient agar teks tetap terbaca */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent pointer-events-none"></div>

            {/* Judul di atas poster */}
            <h1 className="absolute bottom-6 left-8 right-8 text-white text-3xl sm:text-4xl font-bold drop-shadow-lg leading-snug">
              {kegiatan.judul_kegiatan}
            </h1>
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
            </div>

            {/* Deskripsi */}
            <div className="text-gray-700 leading-relaxed whitespace-pre-line mb-10">
              {kegiatan.deskripsi || "Tidak ada deskripsi untuk kegiatan ini."}
            </div>

            {/* Tombol Aksi */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/"
                className="flex-1 text-center bg-gray-100 hover:bg-gray-200 !text-gray-700 font-semibold py-3 rounded-lg transition-all duration-200"
              >
                Kembali ke Daftar
              </Link>

              <Link
                to={`/absensi/${id}`}
                className="flex-1 text-center bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              >
                Isi Absensi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
