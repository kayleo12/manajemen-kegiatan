import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, Edit3, FileText } from "lucide-react";
import api from "../../api/api";

export default function BeritaAcaraList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/berita-acara").then((res) => {
      setList(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded-2xl shadow-md border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Daftar Berita Acara
        </h2>
        <Link
          to="/berita-acara/tambah"
          className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 
                     text-white px-4 py-2 rounded-lg font-semibold shadow-md transition"
        >
          <PlusCircle size={18} /> Tambah Berita Acara
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-600 text-center py-4">⏳ Memuat data...</p>
      ) : list.length === 0 ? (
        <p className="text-gray-600 text-center py-4">
          ⚠️ Belum ada berita acara yang tersimpan.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-100 text-gray-800 font-semibold">
              <tr>
                <th className="px-4 py-3 text-left border-b">No.</th>
                <th className="px-4 py-3 text-left border-b">Kegiatan</th>
                <th className="px-4 py-3 text-left border-b">Admin</th>
                <th className="px-4 py-3 text-left border-b">Tanggal</th>
                <th className="px-4 py-3 text-center border-b">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-gray-800">
              {list.map((item, index) => (
                <tr
                  key={item.id_berita_acara}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-2 font-medium text-gray-700">
                    {index + 1}
                  </td>
                  <td className="px-4 py-2">{item.kegiatan?.judul_kegiatan}</td>
                  <td className="px-4 py-2">{item.admin?.nama}</td>
                  <td className="px-4 py-2 text-gray-700">
                    {new Date(item.created_at).toLocaleDateString("id-ID")}
                  </td>
                  <td className="px-4 py-2 text-center">
                    <div className="flex justify-center gap-3">
                      <Link
                        to={`/berita-acara/edit/${item.id_berita_acara}`}
                        className="text-blue-600 hover:text-blue-800 transition"
                        title="Edit"
                      >
                        <Edit3 size={18} />
                      </Link>
                      <Link
                        to={`/berita-acara/${item.id_berita_acara}`}
                        className="text-gray-600 hover:text-gray-800 transition"
                        title="Lihat Detail"
                      >
                        <FileText size={18} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
