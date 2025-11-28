import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, FileDown } from "lucide-react";
import api from "../../api/api";

export default function BeritaAcaraDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/berita-acara/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error(err);
        setError("Gagal memuat data berita acara.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="text-center py-10 text-gray-500">
        Memuat data berita acara...
      </div>
    );

  if (error)
    return (
      <div className="text-center text-red-600 font-medium py-10">{error}</div>
    );

  if (!data)
    return (
      <div className="text-center text-gray-500 py-10">
        Data berita acara tidak ditemukan.
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto bg-white shadow-md rounded-2xl p-8 border border-gray-200">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">
            Detail Berita Acara
          </h2>
          <p className="text-gray-500 text-sm">
            Ditulis oleh {data.admin?.nama || "Admin"} pada{" "}
            {new Date(data.created_at).toLocaleDateString("id-ID")}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/berita-acara"
            className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 rounded-lg transition"
          >
            <ArrowLeft size={18} /> Kembali
          </Link>
          <button
            type="button"
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-lg shadow transition"
            onClick={async () => {
              const token = localStorage.getItem("token");
              try {
                const response = await fetch(
                  `http://127.0.0.1:8000/api/berita-acara/${id}/export-pdf`,
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                      Accept: "application/pdf",
                    },
                  }
                );

                if (!response.ok) throw new Error("Gagal export PDF");

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `Berita_Acara_${id}.pdf`;
                a.click();
                window.URL.revokeObjectURL(url);
              } catch (err) {
                console.error(err);
                alert("Gagal export PDF");
              }
            }}
          >
            <FileDown size={18} /> Export PDF
          </button>
        </div>
      </div>

      {/* Kegiatan Info */}
      <div className="border-t border-gray-200 pt-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Informasi Kegiatan
        </h3>
        <div className="grid sm:grid-cols-2 gap-3 text-gray-700 text-sm">
          <p>
            <span className="font-medium">Judul:</span>{" "}
            {data.kegiatan?.judul_kegiatan}
          </p>
          <p>
            <span className="font-medium">Tanggal:</span>{" "}
            {data.kegiatan?.tanggal
              ? new Date(data.kegiatan.tanggal).toLocaleDateString("id-ID")
              : "-"}
          </p>
          <p>
            <span className="font-medium">Lokasi:</span>{" "}
            {data.kegiatan?.lokasi || "-"}
          </p>
          <p>
            <span className="font-medium">Penyelenggara:</span>{" "}
            {data.kegiatan?.penyelenggara || "-"}
          </p>
        </div>
      </div>

      {/* Notulensi */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Notulensi</h3>
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 leading-relaxed whitespace-pre-line">
          {data.notulensi || "Belum ada notulensi."}
        </div>
      </div>

      {/* Tanggapan */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Tanggapan</h3>
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 leading-relaxed whitespace-pre-line">
          {data.tanggapan || "Belum ada tanggapan."}
        </div>
      </div>

      {/* Dokumentasi Foto */}
      {data.foto?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Dokumentasi Kegiatan
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {data.foto.map((f) => (
              <div
                key={f.id}
                className="border rounded-lg overflow-hidden shadow-sm"
              >
                <img
                  src={`http://127.0.0.1:8000/storage/${f.file_path}`}
                  alt={f.keterangan || "Foto dokumentasi"}
                  className="w-full h-40 object-cover"
                />
                {f.keterangan && (
                  <p className="text-xs text-gray-600 p-2">{f.keterangan}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
