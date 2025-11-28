import { useContext, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../auth/AuthProvider";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  FileText,
  LogOut,
  User,
  Settings,
  X,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import api from "../api/api";
import logo from "../assets/logo.png";

export default function AdminLayout({ children }) {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const [admin, setAdmin] = useState({ nama: "", email: "" });
  const [openProfile, setOpenProfile] = useState(false);
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    api.get("/profile").then((res) => {
      setAdmin(res.data);
      setForm({ ...res.data, password: "", password_confirmation: "" });
    });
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
      setAdmin({ nama: form.nama, email: form.email });
    } catch (err) {
      setMessage("❌ Gagal memperbarui profil. Pastikan data sudah benar.");
    } finally {
      setLoading(false);
    }
  };

  const navLinks = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Daftar Kegiatan", icon: CalendarDays, path: "/kegiatan/daftar" },
    { name: "Absensi Peserta", icon: ClipboardList, path: "/absensi" },
    { name: "Berita Acara", icon: FileText, path: "/berita-acara" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white flex flex-col shadow-xl">
        <div className="px-6 py-6 border-b border-blue-700">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Logo" className="w-10 h-12" />
            <div>
              <h2 className="text-xl font-bold tracking-wide">Panel Admin</h2>
              <p className="text-blue-200 text-xs">
                Diskominfosantik Prov. Kalteng
              </p>
            </div>
          </div>
        </div>

        {/* Navigasi */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
                  isActive
                    ? "bg-blue-700 text-white shadow-inner"
                    : "text-blue-100 hover:bg-blue-700 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Tombol Keluar */}
        <div className="p-4 border-t border-blue-700">
          <button
            onClick={() => setConfirmLogout(true)}
            className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 py-2 rounded-lg font-semibold text-sm transition"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-bold text-gray-800 leading-tight">
              Sistem Informasi Kegiatan
            </h1>
            <span className="text-gray-400 text-sm hidden sm:inline">
              | Admin Panel
            </span>
          </div>

          {/* Profil Admin */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setOpenProfile(true)}
          >
            <div className="bg-blue-100 text-blue-700 rounded-full w-9 h-9 flex items-center justify-center font-semibold group-hover:bg-blue-200">
              {admin?.nama ? admin.nama.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="text-sm text-gray-700">
              <p className="font-semibold">{admin?.nama || "Admin"}</p>
              <p className="text-gray-400 text-xs">{admin?.email}</p>
            </div>
            <Settings
              size={18}
              className="text-gray-400 group-hover:text-blue-600 transition"
            />
          </div>
        </header>

        {/* Konten Halaman */}
        <section className="flex-1 p-6">{children}</section>
      </main>

      {/* Modal Profil */}
      {openProfile && (
        <div className="fixed inset-0 bg-white/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 relative border border-gray-200">
            <button
              onClick={() => setOpenProfile(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>

            <div className="flex items-center mb-5 gap-3">
              <div className="bg-blue-100 text-blue-700 p-3 rounded-full">
                <User size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Profil Admin
                </h2>
                <p className="text-gray-500 text-sm">
                  Ubah informasi akun Anda di bawah ini.
                </p>
              </div>
            </div>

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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg 
                    bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 
                    focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Alamat Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg 
                    bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 
                    focus:outline-none"
                />
              </div>

              {/* Password Baru */}
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Password Baru
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Isi jika ingin ubah password"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white 
                      text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Konfirmasi Password */}
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswordConfirm ? "text" : "password"}
                    name="password_confirmation"
                    value={form.password_confirmation}
                    onChange={handleChange}
                    placeholder="Ulangi password baru"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white 
                      text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  >
                    {showPasswordConfirm ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-5 py-2 rounded-lg transition disabled:opacity-50"
                >
                  <Save size={18} />
                  {loading ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Konfirmasi Logout */}
      {confirmLogout && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-sm p-6 rounded-2xl shadow-xl text-center border border-gray-200 relative">
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              Konfirmasi Logout
            </h2>
            <p className="text-gray-600 text-sm mb-5">
              Apakah Anda yakin ingin keluar dari akun admin?
            </p>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => setConfirmLogout(false)}
                className="px-4 py-2 rounded-lg border bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold transition"
              >
                Batal
              </button>

              <button
                onClick={logout}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
