import { useState, useEffect } from "react";
import { Save, User } from "lucide-react";
import api from "../../api/api";
import AdminLayout from "../../layouts/AdminLayout";

export default function Profile() {
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/profile").then((res) => setForm(res.data));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await api.put("/profile", form);
      setMessage(res.data.message);
    } catch (err) {
      setMessage("❌ Gagal memperbarui profil. Pastikan data sudah benar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50 flex items-start justify-center py-10 px-4">
        <div className="max-w-4xl w-full bg-white shadow-md rounded-2xl p-8 border border-gray-200">
          {/* Header Section */}
          <div className="flex items-center mb-6 space-x-3">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
              <User size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Profil Admin</h2>
              <p className="text-gray-500 text-sm">
                Perbarui informasi akun Anda di bawah ini.
              </p>
            </div>
          </div>

          {/* Notifikasi */}
          {message && (
            <div
              className={`mb-5 px-4 py-3 rounded-lg text-center font-medium ${
                message.includes("berhasil")
                  ? "bg-green-100 text-green-700 border border-green-300"
                  : "bg-red-100 text-red-700 border border-red-300"
              }`}
            >
              {message}
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="nama"
                value={form.nama}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Alamat Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="contoh@email.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Password Baru
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Isi jika ingin ubah password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Konfirmasi Password
              </label>
              <input
                type="password"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={handleChange}
                placeholder="Ulangi password baru"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="col-span-2 flex justify-end mt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md transition-all duration-200 disabled:opacity-50"
              >
                <Save size={18} />
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
