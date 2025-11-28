import { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../../api/api";
import {
  Calendar,
  MapPin,
  Clock,
  User,
  FileText,
  Image as ImageIcon,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import DatePicker from "react-datepicker";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import "react-datepicker/dist/react-datepicker.css";
import "react-toastify/dist/ReactToastify.css";

export default function KegiatanFormModal({ onClose, onSuccess }) {
  const calendarRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [form, setForm] = useState({
    judul_kegiatan: "",
    tanggal: "",
    waktu: "",
    lokasi: "",
    penyelenggara: "",
    deskripsi: "",
    id_admin: Number(localStorage.getItem("id_admin") || 1),
  });

  const [selectedDate, setSelectedDate] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [errors, setErrors] = useState({});

  // Lock body scroll & focus close button when mounted
  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    // focus close for quick escape on keyboard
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

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setShowCalendar(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBackdrop = (e) => {
    // Tutup kalau klik di backdrop (bukan di panel)
    if (panelRef.current && !panelRef.current.contains(e.target)) onClose?.();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    const isoDate = date ? format(date, "yyyy-MM-dd") : "";
    setForm((prev) => ({ ...prev, tanggal: isoDate }));
    setErrors((prev) => ({ ...prev, tanggal: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    if (!form.tanggal) {
      newErrors.tanggal = ["Tanggal kegiatan wajib diisi."];
    } else if (form.tanggal < todayStr) {
      newErrors.tanggal = ["Tanggal kegiatan tidak boleh sebelum hari ini."];
    }

    if (form.tanggal === todayStr && form.waktu) {
      const [hours, minutes] = form.waktu.split(":").map(Number);
      const eventTime = hours * 60 + minutes;
      const nowTime = today.getHours() * 60 + today.getMinutes();
      if (eventTime < nowTime) {
        newErrors.waktu = [
          "Waktu kegiatan tidak boleh sebelum waktu saat ini.",
        ];
      }
    }

    if (!form.judul_kegiatan.trim()) {
      newErrors.judul_kegiatan = ["Judul kegiatan wajib diisi."];
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      if (form.poster) formData.append("poster", form.poster);

      await api.post("/kegiatan", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Kegiatan berhasil ditambahkan!");
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan saat menambah kegiatan.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onMouseDown={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kegiatan-modal-title"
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
        {/* Header sticky */}
        <div className="sticky top-0 z-10 bg-white border-b px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <FileText className="text-blue-600" size={22} />
            <h2
              id="kegiatan-modal-title"
              className="text-lg sm:text-2xl font-bold text-gray-800"
            >
              Tambah Kegiatan Baru
            </h2>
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

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 custom-scroll elegant-scroll">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <FormField
                label="Judul Kegiatan"
                name="judul_kegiatan"
                type="text"
                placeholder="Masukkan judul kegiatan"
                value={form.judul_kegiatan}
                onChange={handleChange}
                error={errors.judul_kegiatan}
              />

              {/* Date field + responsive popover */}
              <div className="relative" ref={calendarRef}>
                <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
                  <Calendar size={16} /> Tanggal
                </label>
                <div className="relative">
                  <input
                    id="tanggalInput"
                    type="text"
                    value={
                      selectedDate ? format(selectedDate, "dd/MM/yyyy") : ""
                    }
                    onFocus={() => setShowCalendar(true)}
                    readOnly
                    placeholder="Pilih tanggal kegiatan"
                    className={`w-full border rounded-lg p-3 pr-10 text-gray-800 bg-white focus:ring-2 transition ${
                      errors.tanggal
                        ? "border-red-500 focus:ring-red-300 animate-shake"
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  <Calendar
                    size={18}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>

                {showCalendar && (
                  <div
                    className="
                      absolute top-full mt-2 z-50 bg-white border border-gray-200 rounded-lg shadow-lg
                      w-[calc(100vw-2rem)] max-w-sm sm:max-w-none
                    "
                  >
                    <DatePicker
                      inline
                      selected={selectedDate}
                      onChange={(date) => {
                        handleDateChange(date);
                        setShowCalendar(false);
                      }}
                      locale={id}
                      dateFormat="dd/MM/yyyy"
                      minDate={new Date()}
                      renderCustomHeader={({
                        date,
                        decreaseMonth,
                        increaseMonth,
                      }) => (
                        <div className="flex items-center justify-between px-3 py-2 border-b">
                          <button
                            type="button"
                            onClick={decreaseMonth}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <span className="font-semibold text-gray-700">
                            {format(date, "MMMM yyyy", { locale: id })}
                          </span>
                          <button
                            type="button"
                            onClick={increaseMonth}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                          >
                            <ChevronRight size={20} />
                          </button>
                        </div>
                      )}
                    />
                  </div>
                )}
                {errors.tanggal && <FancyError message={errors.tanggal[0]} />}
              </div>

              <FormField
                label="Waktu"
                name="waktu"
                type="time"
                value={form.waktu}
                onChange={handleChange}
                error={errors.waktu}
                icon={<Clock size={16} />}
              />

              <FormField
                label="Lokasi"
                name="lokasi"
                type="text"
                placeholder="Masukkan lokasi kegiatan"
                value={form.lokasi}
                onChange={handleChange}
                error={errors.lokasi}
                icon={<MapPin size={16} />}
              />

              <FormField
                label="Penyelenggara"
                name="penyelenggara"
                type="text"
                placeholder="Masukkan nama penyelenggara"
                value={form.penyelenggara}
                onChange={handleChange}
                error={errors.penyelenggara}
                icon={<User size={16} />}
                full
              />

              <div className="md:col-span-2">
                <label className="text-gray-700 font-medium mb-1 block">
                  Deskripsi
                </label>
                <textarea
                  name="deskripsi"
                  value={form.deskripsi}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Tuliskan deskripsi kegiatan..."
                  className={`w-full border rounded-lg p-3 text-gray-800 bg-white focus:ring-2 transition ${
                    errors.deskripsi
                      ? "border-red-500 focus:ring-red-300 animate-shake"
                      : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.deskripsi && (
                  <FancyError message={errors.deskripsi[0]} />
                )}
              </div>

              <PosterUpload form={form} setForm={setForm} />
            </div>
          </form>
        </div>

        {/* Footer sticky */}
        <div className="sticky bottom-0 z-10 bg-white border-t px-4 sm:px-6 py-3">
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition"
            >
              Batal
            </button>
            <button
              form="__kegiatan_form" /* optional if you give form id */
              type="submit"
              onClick={(e) => {
                // trigger submit dari form di atas
                const formEl = panelRef.current?.querySelector("form");
                formEl?.dispatchEvent(
                  new Event("submit", { cancelable: true, bubbles: true })
                );
              }}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
            >
              Simpan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Komponen Reusable (boleh tetap seperti punyamu) ===== */

function FormField({
  label,
  name,
  type,
  placeholder,
  value,
  onChange,
  error,
  icon,
  full,
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
        {icon} {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full border rounded-lg p-3 text-gray-800 bg-white focus:ring-2 transition ${
          error
            ? "border-red-500 focus:ring-red-300 animate-shake"
            : "border-gray-300 focus:ring-blue-500"
        }`}
      />
      {error && <FancyError message={error[0]} />}
    </div>
  );
}

function FancyError({ message }) {
  return (
    <div className="mt-2 bg-red-50 border border-red-300 text-red-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2 shadow-sm">
      <AlertCircle size={16} />
      <span>{message}</span>
    </div>
  );
}

function PosterUpload({ form, setForm }) {
  return (
    <div className="md:col-span-2">
      <label className="text-gray-700 font-medium mb-1 block">
        Poster Kegiatan
      </label>
      <div
        className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
        onClick={() => document.getElementById("posterInput").click()}
      >
        {!form.posterPreview ? (
          <>
            <ImageIcon className="w-12 h-12 text-gray-400 mb-2" />
            <p className="text-gray-500 text-sm text-center">
              Klik atau seret file gambar ke sini
            </p>
          </>
        ) : (
          <img
            src={form.posterPreview}
            alt="Preview Poster"
            className="w-full max-h-64 object-contain rounded-lg"
          />
        )}
        <input
          type="file"
          id="posterInput"
          name="poster"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              setForm((prev) => ({
                ...prev,
                poster: file,
                posterPreview: URL.createObjectURL(file),
              }));
            }
          }}
          className="hidden"
        />
      </div>
    </div>
  );
}
