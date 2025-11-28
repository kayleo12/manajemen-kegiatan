import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import logo from "../../assets/logo.png";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Step 2: Kirim request login
      const res = await fetch("http://127.0.0.1:8000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include", // penting: kirim cookie ke Laravel
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login gagal");

      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 border border-gray-200">
        {/* Logo dan Judul */}
        <div className="text-center mb-6">
          <img
            src={logo}
            alt="Logo Pemerintah"
            className="mx-auto w-24 mb-3 drop-shadow-md"
          />
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
            Selamat Datang
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Silakan masuk ke sistem manajemen kegiatan
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-2 text-center mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Alamat Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="contoh@email.com"
              className="w-full px-4 py-2 text-gray-800 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Kata Sandi
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Masukkan kata sandi"
              className="w-full px-4 py-2 pr-10 text-gray-800 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[38px] cursor-pointer text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-semibold shadow-sm transition duration-200"
          >
            Masuk
          </button>
        </form>

        <p className="text-center text-gray-600 mt-5 text-sm">
          Belum memiliki akun?{" "}
          <Link to="/register" className="text-blue-700 hover:underline">
            Daftar di sini
          </Link>
        </p>

        {/* Footer kecil */}
        <div className="text-center text-gray-400 text-xs mt-6 border-t pt-3">
          © {new Date().getFullYear()} Diskominfosantik Provinsi Kalimantan
          Tengah
        </div>
      </div>
    </div>
  );
}
