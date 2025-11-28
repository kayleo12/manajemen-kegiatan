import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import PublicLayout from "../../layouts/PublicLayout";

function isUpcomingOrToday(tanggal) {
  if (!tanggal) return true;
  const d = new Date(tanggal);
  if (Number.isNaN(d.getTime())) return true;
  const today = new Date();
  d.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return d >= today;
}

function toPosterUrl(item) {
  if (item.poster_url) return item.poster_url;
  if (item.poster) {
    return `${import.meta.env.VITE_API_URL}/storage/${item.poster}`;
  }
  return null;
}

export default function KegiatanList() {
  const [kegiatan, setKegiatan] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        // /kegiatan = endpoint publik (indexPublic) -> HANYA data Publish
        const res = await api.get("/kegiatan");
        const data = Array.isArray(res.data) ? res.data : [];

        const refined = data
          // Jika ingin tampilkan semua Publish (termasuk yang lewat), komentari baris di bawah:
          .filter((it) => isUpcomingOrToday(it.tanggal))
          .map((it) => ({ ...it, poster_url: toPosterUrl(it) }))
          .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

        setKegiatan(refined);
      } catch (e) {
        console.error("Gagal ambil kegiatan:", e);
      }
    })();
  }, []);

  return (
    <PublicLayout>
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        Daftar Kegiatan Terkini
      </h2>

      {kegiatan.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {kegiatan.map((item) => (
            <div
              key={item.id_kegiatan}
              className="group bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col"
            >
              {/* Poster */}
              <div className="relative w-full h-48 bg-gray-100 flex items-center justify-center">
                {item.poster_url ? (
                  <img
                    src={item.poster_url}
                    alt="Poster Kegiatan"
                    className="absolute inset-0 w-full h-full object-cover z-0"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 z-10">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-10 w-10 mb-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm3 0l5 7 3-4 5 7"
                      />
                    </svg>
                    <span className="text-sm font-medium text-gray-500">
                      No Image
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col flex-1 p-5 relative z-10 bg-white">
                {/* Judul */}
                <h3 className="text-lg font-semibold text-blue-800 mb-2 line-clamp-2">
                  {item.judul_kegiatan}
                </h3>

                {/* Detail */}
                <div className="text-sm text-gray-600 space-y-1 mb-3">
                  <p>
                    <span className="font-medium text-gray-700">Tanggal:</span>{" "}
                    {new Date(item.tanggal).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  {item.waktu && (
                    <p>
                      <span className="font-medium text-gray-700">Waktu:</span>{" "}
                      {String(item.waktu).substring(0, 5)} WIB
                    </p>
                  )}
                  {item.lokasi && (
                    <p>
                      <span className="font-medium text-gray-700">Lokasi:</span>{" "}
                      {item.lokasi}
                    </p>
                  )}
                  {item.penyelenggara && (
                    <p>
                      <span className="font-medium text-gray-700">
                        Penyelenggara:
                      </span>{" "}
                      {item.penyelenggara}
                    </p>
                  )}
                </div>

                {/* Link */}
                <div className="mt-auto pt-3">
                  <Link
                    to={`/kegiatan/${item.id_kegiatan}`}
                    className="inline-block w-full text-center bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    Lihat Detail &amp; Absensi
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 py-20 bg-white rounded-xl shadow-sm border border-gray-200">
          Belum ada kegiatan yang tersedia saat ini.
        </div>
      )}
    </PublicLayout>
  );
}
