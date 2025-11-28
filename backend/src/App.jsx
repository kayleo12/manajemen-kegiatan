// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Layout
import AdminLayout from "./layouts/AdminLayout";

// Halaman Admin
import Dashboard from "./pages/admin/Dashboard";
import KegiatanFormAdmin from "./pages/admin/KegiatanFormAdmin";
import KegiatanEdit from "./pages/admin/KegiatanEdit";
import DaftarKegiatan from "./pages/admin/DaftarKegiatan";
import AbsensiPeserta from "./pages/admin/AbsensiPeserta";
import Profile from "./pages/admin/Profile";
import BeritaAcaraList from "./pages/admin/BeritaAcaraList";
import BeritaAcaraForm from "./pages/admin/BeritaAcaraForm";
import BeritaAcaraDetail from "./pages/admin/BeritaAcaraDetail";

// Halaman Auth
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Halaman Public
import KegiatanList from "./pages/public/KegiatanList";
import KegiatanDetail from "./pages/public/KegiatanDetail";
import AbsensiForm from "./pages/public/AbsensiForm";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Halaman Public */}
          <Route path="/" element={<KegiatanList />} />
          <Route path="/kegiatan/:id" element={<KegiatanDetail />} />
          <Route path="/absensi/:id" element={<AbsensiForm />} />

          {/* Halaman Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Halaman Admin - hanya untuk admin */}
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/kegiatan/tambah"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <KegiatanFormAdmin />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/kegiatan/edit/:id"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <KegiatanEdit />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/kegiatan/daftar"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <DaftarKegiatan />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/absensi"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <AbsensiPeserta />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/berita-acara"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <BeritaAcaraList />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/berita-acara/tambah"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <BeritaAcaraForm />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/berita-acara/edit/:id"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <BeritaAcaraForm />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/berita-acara/:id"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout>
                  <BeritaAcaraDetail />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* Halaman jika bukan admin */}
          <Route
            path="/unauthorized"
            element={
              <div className="p-6 text-center text-red-600 font-semibold">
                Akses ditolak — hanya admin yang bisa membuka halaman ini.
              </div>
            }
          />
        </Routes>

        {/* Toast Notifikasi */}
        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          pauseOnHover
          theme="colored"
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
