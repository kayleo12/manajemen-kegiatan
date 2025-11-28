import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import PublicLayout from "../../layouts/PublicLayout";

export default function KegiatanList() {
  const [kegiatan, setKegiatan] = useState([]);
  const BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const fetchKegiatan = async () => {
    try {
      const res = await api.get("/kegiatan");
      setKegiatan(res.data);
    } catch (error) {
      console.error("Gagal mengambil data kegiatan:", error);
    }
  };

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
              <div className="h-48 bg-gray-100 overflow-hidden">
                <img
                  src={
                    item.poster
                      ? `${BASE_URL}/storage/${item.poster}`
                      : "https://via.placeholder.com/400x250?text=Kegiatan"
                  }
                  alt={item.judul_kegiatan}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Konten */}
              <div className="flex flex-col flex-1 p-5">
                <h3 className="text-lg font-semibold text-blue-800 mb-2 line-clamp-2 min-h-[3.5rem]">
                  {item.judul_kegiatan}
                </h3>

                <div className="text-sm text-gray-600 space-y-1 mb-3 flex-grow">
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
                      {item.waktu.substring(0, 5)} WIB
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

                <div className="mt-auto pt-3">
                  <Link
                    to={`/kegiatan/${item.id_kegiatan}`}
                    className="inline-block w-full text-center bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    Lihat Detail & Absensi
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
