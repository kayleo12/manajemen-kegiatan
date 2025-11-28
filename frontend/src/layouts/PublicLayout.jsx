import logo from "../assets/logo.png";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="w-full py-4 flex flex-col sm:flex-row items-center sm:items-start justify-start">
          <div className="flex items-center space-x-3 ml-4 sm:ml-6">
            <img src={logo} alt="Logo" className="w-12 h-12 object-contain" />
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Sistem Informasi Kegiatan & Absensi
              </h1>
              <p className="text-gray-500 text-sm">
                Diskominfosantik Provinsi Kalimantan Tengah
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Konten utama */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-10">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} Diskominfosantik Provinsi Kalimantan
          Tengah. Semua hak dilindungi.
        </div>
      </footer>
    </div>
  );
}
