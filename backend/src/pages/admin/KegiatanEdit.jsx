import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/api";
import { toast } from "react-toastify";
import { Calendar, MapPin, Clock, User, FileText } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

export default function KegiatanEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const idAdmin = parseInt(localStorage.getItem("id_admin")) || 1;

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    judul_kegiatan: "",
    tanggal: "",
    waktu: "",
    lokasi: "",
    penyelenggara: "",
    deskripsi: "",
    poster: null,
    id_admin: idAdmin,
    hapus_poster: false,
  });

  // === Ambil data kegiatan berdasarkan ID ===
  useEffect(() => {
    const fetchKegiatan = async () => {
      try {
        const res = await api.get(`/kegiatan/${id}`);
        const data = res.data;

        setForm({
          judul_kegiatan: data.judul_kegiatan || "",
          tanggal: data.tanggal || "",
          waktu: data.waktu || "",
          lokasi: data.lokasi || "",
          penyelenggara: data.penyelenggara || "",
          deskripsi: data.deskripsi || "",
          poster: data.poster || null,
          id_admin: idAdmin,
        });
      } catch (error) {
        console.error("Gagal memuat data kegiatan:", error);
        toast.error("❌ Gagal memuat data kegiatan");
      } finally {
        setLoading(false);
      }
    };

    fetchKegiatan();
  }, [id]);

  // === Handle input form ===
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "poster") {
      setForm((prev) => ({
        ...prev,
        poster: files && files.length > 0 ? files[0] : prev.poster,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleRemovePoster = () => {
    setForm((prev) => ({
      ...prev,
      poster: null,
      hapus_poster: true,
    }));
  };

  // === Submit perubahan ===
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("judul_kegiatan", form.judul_kegiatan);
      formData.append("tanggal", form.tanggal);
      formData.append("waktu", form.waktu);
      formData.append("lokasi", form.lokasi);
      formData.append("penyelenggara", form.penyelenggara);
      formData.append("deskripsi", form.deskripsi);
      formData.append("id_admin", parseInt(form.id_admin));
      formData.append("hapus_poster", form.hapus_poster ? "1" : "0");

      // untuk method override agar Laravel bisa membaca FormData PUT
      formData.append("_method", "PUT");

      // hanya kirim poster jika benar-benar file baru
      if (form.poster instanceof File) {
        formData.append("poster", form.poster);
      }

      // debug
      console.log("Data dikirim ke server:");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ":", pair[1]);
      }

      const res = await api.post(`/kegiatan/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("✅ Kegiatan berhasil diperbarui!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Gagal memperbarui kegiatan:", error);

      if (error.response) {
        console.error("Server response:", error.response.data);
        toast.error(
          JSON.stringify(
            error.response.data.errors || error.response.data.message
          )
        );
      } else {
        toast.error("Terjadi kesalahan saat memperbarui kegiatan.");
      }
    }
  };

  // === Tampilan saat loading ===
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500 animate-pulse">
        Memuat data kegiatan...
      </div>
    );
  }

  // === Tampilan Form ===
  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 border-b pb-3">
        <FileText className="text-blue-600" size={26} />
        <h2 className="text-2xl font-bold text-gray-800">Edit Kegiatan</h2>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Judul */}
          <div>
            <label className="text-gray-700 font-medium mb-1 block">
              Judul Kegiatan
            </label>
            <input
              type="text"
              name="judul_kegiatan"
              value={form.judul_kegiatan}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Masukkan judul kegiatan"
              required
            />
          </div>

          {/* Tanggal */}
          <div>
            <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
              <Calendar size={16} /> Tanggal
            </label>
            <input
              type="date"
              name="tanggal"
              value={form.tanggal}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              required
            />
          </div>

          {/* Waktu */}
          <div>
            <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
              <Clock size={16} /> Waktu
            </label>
            <input
              type="time"
              name="waktu"
              value={form.waktu}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              required
            />
          </div>

          {/* Lokasi */}
          <div>
            <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
              <MapPin size={16} /> Lokasi
            </label>
            <input
              type="text"
              name="lokasi"
              value={form.lokasi}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Masukkan lokasi kegiatan"
              required
            />
          </div>

          {/* Penyelenggara */}
          <div className="md:col-span-2">
            <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
              <User size={16} /> Penyelenggara
            </label>
            <input
              type="text"
              name="penyelenggara"
              value={form.penyelenggara}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Masukkan nama penyelenggara"
              required
            />
          </div>

          {/* Deskripsi */}
          <div className="md:col-span-2">
            <label className="text-gray-700 font-medium mb-1 block">
              Deskripsi
            </label>
            <textarea
              name="deskripsi"
              value={form.deskripsi}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              rows="4"
              placeholder="Tuliskan deskripsi kegiatan..."
            />
          </div>

          {/* Poster Upload */}
          <div className="md:col-span-2">
            <label className="block text-gray-800 font-semibold mb-2">
              Poster
            </label>

            <div className="relative flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl p-6 hover:border-blue-400 transition duration-300 bg-gray-50/60">
              {!form.poster ? (
                <label className="flex flex-col items-center justify-center w-full cursor-pointer">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10 text-gray-400 mb-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 19V6M5 12l7-7 7 7" />
                    <path d="M5 19h14" />
                  </svg>
                  <p className="text-sm text-gray-600 text-center">
                    <span className="font-medium text-blue-600 hover:underline">
                      Klik untuk unggah
                    </span>{" "}
                    atau seret gambar ke sini
                  </p>
                  <input
                    type="file"
                    name="poster"
                    accept="image/*"
                    onChange={handleChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>
              ) : (
                <div className="relative">
                  <img
                    src={
                      form.poster instanceof File
                        ? URL.createObjectURL(form.poster)
                        : `${import.meta.env.VITE_API_URL}/storage/${
                            form.poster
                          }`
                    }
                    alt="Poster Preview"
                    className="w-48 h-auto rounded-xl border shadow-md hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onClick={handleRemovePoster}
                    className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 shadow-md transition"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
