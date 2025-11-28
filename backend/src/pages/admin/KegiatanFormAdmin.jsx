// src/pages/admin/KegiatanForm.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { toast } from "react-toastify";
import { Calendar, MapPin, Clock, User, FileText } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

export default function KegiatanForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    judul_kegiatan: "",
    tanggal: "",
    waktu: "",
    lokasi: "",
    penyelenggara: "",
    deskripsi: "",
    poster: null, // File
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "poster") {
      setForm((prev) => ({ ...prev, poster: files?.[0] ?? null }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!form.judul_kegiatan.trim() || !form.tanggal.trim()) {
      toast.warning("⚠️ Harap isi judul & tanggal!");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("judul_kegiatan", form.judul_kegiatan.trim());
      fd.append("tanggal", form.tanggal);
      if (form.waktu) fd.append("waktu", form.waktu);
      if (form.lokasi) fd.append("lokasi", form.lokasi.trim());
      if (form.penyelenggara)
        fd.append("penyelenggara", form.penyelenggara.trim());
      if (form.deskripsi) fd.append("deskripsi", form.deskripsi.trim());
      if (form.poster instanceof File) fd.append("poster", form.poster);

      // ⛔️ JANGAN kirim id_admin — server isi dari token
      await api.post("/kegiatan", fd); // Authorization: Bearer <token> dikirim oleh interceptor

      toast.success("Kegiatan berhasil ditambahkan!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Gagal menambah kegiatan:", error?.response || error);
      if (error?.response?.status === 401) {
        toast.error("Sesi habis / belum login. Silakan login lagi.");
        navigate("/login");
      } else if (error?.response?.status === 422) {
        const data = error.response.data;
        setErrors(data?.errors || {});
        toast.error(data?.message || "Data tidak valid");
      } else {
        toast.error("Terjadi kesalahan server");
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 border-b pb-3">
        <FileText className="text-blue-600" size={26} />
        <h2 className="text-2xl font-bold text-gray-800">
          Tambah Kegiatan Baru
        </h2>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Judul Kegiatan */}
          <div>
            <label className="text-gray-700 font-medium mb-1 block">
              Judul Kegiatan
            </label>
            <input
              type="text"
              name="judul_kegiatan"
              value={form.judul_kegiatan}
              onChange={handleChange}
              className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                errors.judul_kegiatan ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Masukkan judul kegiatan"
              required
            />
            {errors.judul_kegiatan?.[0] && (
              <p className="text-red-600 text-sm mt-1">
                {errors.judul_kegiatan[0]}
              </p>
            )}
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
              className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                errors.tanggal ? "border-red-500" : "border-gray-300"
              }`}
              required
            />
            {errors.tanggal?.[0] && (
              <p className="text-red-600 text-sm mt-1">{errors.tanggal[0]}</p>
            )}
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
              className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                errors.waktu ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.waktu?.[0] && (
              <p className="text-red-600 text-sm mt-1">{errors.waktu[0]}</p>
            )}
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
              className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                errors.lokasi ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Masukkan lokasi kegiatan"
            />
            {errors.lokasi?.[0] && (
              <p className="text-red-600 text-sm mt-1">{errors.lokasi[0]}</p>
            )}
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
              className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                errors.penyelenggara ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Masukkan nama penyelenggara"
            />
            {errors.penyelenggara?.[0] && (
              <p className="text-red-600 text-sm mt-1">
                {errors.penyelenggara[0]}
              </p>
            )}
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
              className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                errors.deskripsi ? "border-red-500" : "border-gray-300"
              }`}
              rows="4"
              placeholder="Tuliskan deskripsi kegiatan..."
            />
            {errors.deskripsi?.[0] && (
              <p className="text-red-600 text-sm mt-1">{errors.deskripsi[0]}</p>
            )}
          </div>

          {/* Poster Upload */}
          <div className="md:col-span-2">
            <label className="block text-gray-800 font-semibold mb-2">
              Poster (opsional)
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
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>
              ) : (
                <div className="relative">
                  <img
                    src={URL.createObjectURL(form.poster)}
                    alt="Poster Preview"
                    className="w-48 h-auto rounded-xl border shadow-md hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, poster: null }))}
                    className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 shadow-md transition"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
            {errors.poster?.[0] && (
              <p className="text-red-600 text-sm mt-2">{errors.poster[0]}</p>
            )}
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
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}
