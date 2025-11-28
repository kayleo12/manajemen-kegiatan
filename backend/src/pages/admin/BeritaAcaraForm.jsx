import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save } from "lucide-react";
import api from "../../api/api";

export default function BeritaAcaraForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    id_kegiatan: "",
    notulensi: "",
    tanggapan: "",
  });
  const [kegiatan, setKegiatan] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [foto, setFoto] = useState([]);

  // Ambil daftar kegiatan dan data berita acara jika mode edit
  useEffect(() => {
    api.get("/kegiatan").then((res) => setKegiatan(res.data));

    if (id) {
      api.get(`/berita-acara/${id}`).then((res) => {
        const data = res.data;
        setForm({
          id_kegiatan: data.id_kegiatan ?? "",
          notulensi: data.notulensi ?? "",
          tanggapan: data.tanggapan ?? "",
        });
      });
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (id) {
        await api.put(`/berita-acara/${id}`, form);
        setMessage("Berita acara berhasil diperbarui.");
      } else {
        await api.post("/berita-acara", form);
        setMessage("Berita acara berhasil disimpan.");
      }
      setTimeout(() => navigate("/berita-acara"), 1200);
    } catch (err) {
      console.error(err);
      setMessage("Gagal menyimpan berita acara.");
    } finally {
      setLoading(false);
    }

    const handleFileChange = (e) => {
      setFoto(Array.from(e.target.files));
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      foto.forEach((f) => formData.append("foto[]", f));

      const url = id ? `/berita-acara/${id}` : "/berita-acara";
      const method = id ? "put" : "post";
      await api[method](url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/berita-acara");
    };
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-md border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {id ? "Edit" : "Tambah"} Berita Acara
      </h2>

      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-center font-medium ${
            message.includes("berhasil")
              ? "bg-green-100 text-green-700 border border-green-300"
              : "bg-red-100 text-red-700 border border-red-300"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {!id && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Pilih Kegiatan
            </label>
            <select
              name="id_kegiatan"
              value={form.id_kegiatan}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:outline-none
                         bg-white text-gray-800"
              required
            >
              <option value="">-- Pilih Kegiatan --</option>
              {kegiatan.map((k) => (
                <option key={k.id_kegiatan} value={k.id_kegiatan}>
                  {k.judul_kegiatan}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Notulensi
          </label>
          <textarea
            name="notulensi"
            value={form.notulensi}
            onChange={handleChange}
            rows={6}
            placeholder="Tuliskan hasil notulensi kegiatan..."
            className="w-full border border-gray-300 rounded-lg p-3
                       focus:ring-2 focus:ring-blue-500 focus:outline-none
                       bg-white text-gray-800 placeholder-gray-400"
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Tanggapan
          </label>
          <textarea
            name="tanggapan"
            value={form.tanggapan}
            onChange={handleChange}
            rows={4}
            placeholder="Tuliskan tanggapan atau kesimpulan..."
            className="w-full border border-gray-300 rounded-lg p-3
                       focus:ring-2 focus:ring-blue-500 focus:outline-none
                       bg-white text-gray-800 placeholder-gray-400"
          ></textarea>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800
                       text-white font-semibold px-6 py-2.5 rounded-lg
                       shadow-md transition-all duration-200 disabled:opacity-50"
          >
            <Save size={18} />
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
