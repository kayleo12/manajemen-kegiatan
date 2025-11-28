import { useEffect, useRef } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  User,
  FileText,
  Image as ImageIcon,
  X,
} from "lucide-react";

export default function KegiatanDetailModal({ kegiatan, status, onClose }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  // Lock scroll & ESC close
  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleBackdrop = (e) => {
    if (panelRef.current && !panelRef.current.contains(e.target)) onClose?.();
  };

  const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";
    const d = new Date(tanggal);
    if (Number.isNaN(d.getTime())) return "-";
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const formatWaktu = (waktu) => {
    if (!waktu) return "-";
    const [h, m] = waktu.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return waktu;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  const renderStatusBadge = () => {
    if (status === "belum") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-yellow-100 text-yellow-700">
          Belum Dimulai
        </span>
      );
    }
    if (status === "sedang") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-green-100 text-green-700">
          Sedang Berlangsung
        </span>
      );
    }
    if (status === "selesai") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
          Selesai
        </span>
      );
    }
    return "-";
  };

  // coba beberapa kemungkinan field poster
  const posterSrc = kegiatan.poster_url || kegiatan.poster || null; // sesuaikan dengan field backend-mu

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onMouseDown={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-kegiatan-title"
    >
      <div
        ref={panelRef}
        onMouseDown={(e) => e.stopPropagation()}
        className="
          relative z-50
          w-full sm:max-w-3xl 
          bg-gradient-to-b from-white to-gray-50/90
          backdrop-blur-md shadow-2xl ring-1 ring-gray-200
          rounded-2xl overflow-hidden
          h-[92dvh] sm:h-auto sm:max-h-[90dvh]
          flex flex-col
          transition-all duration-300 ease-in-out
        "
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <FileText className="text-blue-600" size={22} />
            <div>
              <h2
                id="detail-kegiatan-title"
                className="text-lg sm:text-2xl font-bold text-gray-800"
              >
                Detail Kegiatan
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Informasi lengkap kegiatan yang dipilih.
              </p>
            </div>
            <button
              ref={closeBtnRef}
              onClick={onClose}
              className="ml-auto inline-flex items-center justify-center rounded-full p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Tutup modal"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 custom-scroll elegant-scroll overscroll-contain">
          {/* Judul & Status */}
          <section className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1">
              {kegiatan.judul_kegiatan || "-"}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar size={14} className="text-gray-400" />
                <span>{formatTanggal(kegiatan.tanggal)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={14} className="text-gray-400" />
                <span>{formatWaktu(kegiatan.waktu)}</span>
              </div>
              <div className="flex items-center gap-1">
                <User size={14} className="text-gray-400" />
                <span>{kegiatan.penyelenggara || "-"}</span>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                {renderStatusBadge()}
                <span className="text-[11px] text-gray-400 uppercase tracking-wide">
                  {kegiatan.is_published === "Publish" ? "Publik" : "Private"}
                </span>
              </div>
            </div>
          </section>

          {/* Detail Info */}
          <section className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-3">
            <InfoRow
              icon={<MapPin size={16} className="text-blue-500" />}
              label="Lokasi"
              value={kegiatan.lokasi || "-"}
            />
            <InfoRow
              icon={<User size={16} className="text-blue-500" />}
              label="Penyelenggara"
              value={kegiatan.penyelenggara || "-"}
            />
            <InfoRow
              icon={<Clock size={16} className="text-blue-500" />}
              label="Waktu"
              value={
                kegiatan.waktu
                  ? `${formatTanggal(kegiatan.tanggal)} • ${formatWaktu(
                      kegiatan.waktu
                    )}`
                  : formatTanggal(kegiatan.tanggal)
              }
            />
            <div>
              <div className="flex items-center space-x-1 leading-none">
                <FileText size={15} className="text-blue-500" />
                <span className="text-[13px] font-semibold text-gray-800">
                  Deskripsi
                </span>
              </div>

              <p className="pl-7 text-gray-900 whitespace-pre-line bg-gray-50 rounded-lg p-3 border border-gray-100 leading-snug">
                {kegiatan.deskripsi || "Tidak ada deskripsi."}
              </p>
            </div>
          </section>

          {/* Poster */}
          <section className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <ImageIcon size={18} className="text-blue-500" />
              <span className="text-sm font-semibold text-gray-800">
                Poster Kegiatan
              </span>
            </div>
            {posterSrc ? (
              <div className="rounded-lg border border-gray-100 bg-gray-50 p-2 flex justify-center">
                <img
                  src={posterSrc}
                  alt="Poster kegiatan"
                  className="max-h-80 w-auto object-contain rounded-md shadow-sm bg-white"
                />
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-sm text-gray-400">
                Tidak ada poster yang diunggah.
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 z-10 bg-white border-t px-4 sm:px-6 py-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="space-y-1 text-sm">
      <div className="flex items-center gap-2 text-gray-700 font-medium">
        <span className="text-blue-500 flex-shrink-0">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="pl-7 text-gray-900 leading-snug">{value}</div>
    </div>
  );
}
