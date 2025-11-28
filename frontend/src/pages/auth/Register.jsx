// src/pages/auth/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import logo from "../../assets/logo.png";

export default function Register() {
  const [form, setForm] = useState({
    nama_admin: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" }); // hapus pesan error saat diketik
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validasi kosong
    const newErrors = {};
    if (!form.nama_admin.trim()) newErrors.nama_admin = "Nama wajib diisi.";
    if (!form.email.trim()) newErrors.email = "Email wajib diisi.";
    if (!form.password.trim()) newErrors.password = "Kata sandi wajib diisi.";
    if (!form.confirm_password.trim())
      newErrors.confirm_password = "Konfirmasi sandi wajib diisi.";

    // Jika ada field kosong
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Validasi kecocokan password
    if (form.password !== form.confirm_password) {
      setError("Kata sandi dan konfirmasi tidak cocok.");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:8000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          nama: form.nama_admin,
          email: form.email,
          password: form.password,
          password_confirmation: form.confirm_password,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Pendaftaran gagal");

      localStorage.setItem("token", data.token);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 border border-gray-300">
        {/* Header */}
        <div className="text-center mb-6">
          <img src={logo} alt="Logo Pemerintah" className="mx-auto w-24 mb-3" />
          <h1 className="text-3xl font-bold text-gray-900">Register</h1>
          <p className="text-gray-600 text-sm mt-1">
            Sistem Informasi Manajemen Kegiatan
          </p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-800 border border-red-300 rounded-lg p-2 text-center mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Nama Admin */}
          <div>
            <label className="block text-gray-900 font-semibold mb-1">
              Nama Admin
            </label>
            <input
              type="text"
              name="nama_admin"
              placeholder="Masukkan nama Anda"
              value={form.nama_admin}
              onChange={handleChange}
              className={`w-full px-4 py-2 border ${
                errors.nama_admin ? "border-red-500" : "border-gray-400"
              } rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-none`}
            />
            {errors.nama_admin && (
              <p className="text-red-600 text-sm mt-1">{errors.nama_admin}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-900 font-semibold mb-1">
              Alamat Email
            </label>
            <input
              type="text"
              name="email"
              placeholder="contoh@email.com"
              value={form.email}
              onChange={handleChange}
              className={`w-full px-4 py-2 border ${
                errors.email ? "border-red-500" : "border-gray-400"
              } rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-none`}
            />
            {errors.email && (
              <p className="text-red-600 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="relative">
            <label className="block text-gray-900 font-semibold mb-1">
              Kata Sandi
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Masukkan kata sandi"
              value={form.password}
              onChange={handleChange}
              className={`w-full px-4 py-2 pr-10 border ${
                errors.password ? "border-red-500" : "border-gray-400"
              } rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-none`}
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[38px] cursor-pointer text-gray-600 hover:text-gray-800"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
            {errors.password && (
              <p className="text-red-600 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          {/* Konfirmasi Password */}
          <div className="relative">
            <label className="block text-gray-900 font-semibold mb-1">
              Konfirmasi Kata Sandi
            </label>
            <input
              type={showConfirm ? "text" : "password"}
              name="confirm_password"
              placeholder="Ulangi kata sandi"
              value={form.confirm_password}
              onChange={handleChange}
              className={`w-full px-4 py-2 pr-10 border ${
                errors.confirm_password ? "border-red-500" : "border-gray-400"
              } rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-none`}
            />
            <span
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-[38px] cursor-pointer text-gray-600 hover:text-gray-800"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
            {errors.confirm_password && (
              <p className="text-red-600 text-sm mt-1">
                {errors.confirm_password}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white text-lg rounded-lg font-semibold transition duration-200 shadow-sm"
          >
            Daftar
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-gray-700 mt-5 text-sm">
          Sudah memiliki akun?{" "}
          <Link to="/login" className="text-blue-700 hover:underline">
            Masuk di sini
          </Link>
        </p>

        <div className="text-center text-gray-500 text-xs mt-6 border-t pt-3">
          © {new Date().getFullYear()} Diskominfosantik Provinsi Kalimantan
          Tengah
        </div>
      </div>
    </div>
  );
}
