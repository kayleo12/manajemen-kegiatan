import { useEffect, useRef, useState } from "react";
import api from "../../api/api";
import { toast } from "react-toastify";
import {
  Calendar,
  MapPin,
  Clock,
  User,
  FileText,
  Image as ImageIcon,
  Trash2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import DatePicker from "react-datepicker";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import "react-toastify/dist/ReactToastify.css";
import "react-datepicker/dist/react-datepicker.css";

/* Helper: normalisasi "HH:mm" / "HH:mm:ss" / "H:mm" → "HH:mm" */
function toHHmm(value = "") {
  if (!value) return "";
  const m = String(value)
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!m) return value;
  const h = String(m[1]).padStart(2, "0");
  const min = String(m[2]).padStart(2, "0");
  return `${h}:${min}`;
}

export default function KegiatanEditModal({ kegiatanId, onClose, onSuccess }) {
  const idAdmin = Number(localStorage.getItem("id_admin") || 1);

  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const calendarRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const [form, setForm] = useState({
    judul_kegiatan: "",
    tanggal: "",
    waktu: "",
    lokasi: "",
    penyelenggara: "",
    deskripsi: "",
    id_admin: idAdmin,
    poster: null,
    posterPreview: null,
    hapusPoster: false,
  });

  const [errors, setErrors] = useState({});

  // Lock scroll & ESC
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

  // Tutup kalender saat klik di luar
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
    if (panelRef.current && !panelRef.current.contains(e.target)) onClose?.();
  };

  // Fetch data kegiatan
  useEffect(() => {
    const fetchKegiatan = async () => {
      try {
        const res = await api.get(`/kegiatan/${kegiatanId}/admin`);
        const data = res.data;

        const parsed = data.tanggal ? parseISO(data.tanggal) : null;

        setForm({
          judul_kegiatan: data.judul_kegiatan || "",
          tanggal: data.tanggal || "",
          waktu: toHHmm(data.waktu || ""),
          lokasi: data.lokasi || "",
          penyelenggara: data.penyelenggara || "",
          deskripsi: data.deskripsi || "",
          id_admin: idAdmin,
          poster: null,
          posterPreview: data.poster
            ? `${import.meta.env.VITE_API_URL}/storage/${data.poster}`
            : null,
          hapusPoster: false,
        });

        setSelectedDate(parsed || null);
      } catch (error) {
        console.error("Gagal memuat data kegiatan:", error);
        toast.error("Gagal memuat data kegiatan");
        onClose?.();
      } finally {
        setLoading(false);
      }
    };
    if (kegiatanId) fetchKegiatan();
  }, [kegiatanId, idAdmin, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setErrors((prev) => ({ ...prev, [name]: null }));

    if (name === "waktu") {
      const cleaned = toHHmm(value);
      setForm((prev) => ({ ...prev, waktu: cleaned }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    const isoDate = date ? format(date, "yyyy-MM-dd") : "";
    setForm((prev) => ({ ...prev, tanggal: isoDate }));
    setErrors((prev) => ({ ...prev, tanggal: null }));
    setShowCalendar(false);
  };

  const validateForm = () => {
    const newErrors = {};
    const now = new Date();
    const todayStr = format(now, "yyyy-MM-dd");

    if (!form.judul_kegiatan.trim()) {
      newErrors.judul_kegiatan = ["Judul kegiatan wajib diisi."];
      return newErrors;
    }

    if (!form.tanggal) {
      newErrors.tanggal = ["Tanggal kegiatan wajib diisi."];
      return newErrors;
    }
    if (form.tanggal < todayStr) {
      newErrors.tanggal = ["Tanggal kegiatan tidak boleh sebelum hari ini."];
      return newErrors;
    }

    const rawTime = (form.waktu || "").trim();
    if (!rawTime) return newErrors;

    const mm = rawTime.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!mm) {
      newErrors.waktu = ["Format waktu harus HH:mm (mis. 09:30)."];
      return newErrors;
    }
    const h = Number(mm[1]);
    const m = Number(mm[2]);
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
      newErrors.waktu = ["Format waktu harus HH:mm (mis. 09:30)."];
      return newErrors;
    }

    if (form.tanggal === todayStr) {
      const eventMins = h * 60 + m;
      const nowMins = now.getHours() * 60 + now.getMinutes();
      if (eventMins < nowMins) {
        newErrors.waktu = ["Waktu kegiatan sudah lewat."];
        return newErrors;
      }
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const el = panelRef.current?.querySelector(`[name="${firstKey}"]`);
      if (el) el.focus();
      return;
    }

    try {
      const formData = new FormData();
      formData.append("judul_kegiatan", form.judul_kegiatan);
      formData.append("tanggal", form.tanggal);
      formData.append("lokasi", form.lokasi || "");
      formData.append("penyelenggara", form.penyelenggara || "");
      formData.append("deskripsi", form.deskripsi || "");
      formData.append("id_admin", form.id_admin);

      if (form.waktu && form.waktu.trim() !== "") {
        formData.append("waktu", form.waktu);
      }
      if (form.poster) {
        formData.append("poster", form.poster);
      }
      formData.append("hapusPoster", form.hapusPoster ? "1" : "0");
      formData.append("_method", "PUT");

      await api.post(`/kegiatan/${kegiatanId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Kegiatan berhasil diperbarui");
      onSuccess?.(); // refresh list
      onClose?.(); // tutup modal
    } catch (error) {
      console.error(
        "Gagal memperbarui kegiatan:",
        error.response?.data || error
      );

      const msg =
        error.response?.data?.message ||
        "Terjadi kesalahan saat memperbarui kegiatan";
      toast.error(msg);

      const fieldErrors = error.response?.data?.errors;
      if (fieldErrors && typeof fieldErrors === "object") {
        const mapped = {};
        Object.keys(fieldErrors).forEach((k) => {
          mapped[k] = Array.isArray(fieldErrors[k])
            ? fieldErrors[k]
            : [String(fieldErrors[k])];
        });
        setErrors(mapped);
      }
    }
  };

  const handlePosterRemove = () => {
    setForm((prev) => ({
      ...prev,
      poster: null,
      posterPreview: null,
      hapusPoster: true,
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onMouseDown={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-kegiatan-title"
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
            <div>
              <h2
                id="edit-kegiatan-title"
                className="text-lg sm:text-2xl font-bold text-gray-800"
              >
                Edit Kegiatan
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Perbarui informasi kegiatan yang dipilih.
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

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 custom-scroll elegant-scroll">
          {loading ? (
            <div className="flex justify-center items-center h-48 text-gray-500 text-sm">
              Memuat data kegiatan...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {/* Judul */}
                <FormField
                  label="Judul Kegiatan"
                  name="judul_kegiatan"
                  type="text"
                  placeholder="Masukkan judul kegiatan"
                  value={form.judul_kegiatan}
                  onChange={handleChange}
                  error={errors.judul_kegiatan}
                />

                {/* Tanggal */}
                <div className="relative" ref={calendarRef}>
                  <label className="flex items-center gap-1 text-gray-700 font-medium mb-1">
                    <Calendar size={16} /> Tanggal
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="tanggal_display"
                      value={
                        selectedDate ? format(selectedDate, "dd/MM/yyyy") : ""
                      }
                      onFocus={() => setShowCalendar(true)}
                      readOnly
                      placeholder="Pilih tanggal kegiatan"
                      className={`w-full border rounded-lg p-2.5 pr-10 text-gray-800 bg-white focus:ring-2 transition ${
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
                    <div className="absolute top-full mt-2 z-30 bg-white border border-gray-200 rounded-lg shadow-lg">
                      <DatePicker
                        inline
                        selected={selectedDate}
                        onChange={handleDateChange}
                        locale={id}
                        dateFormat="dd/MM/yyyy"
                        minDate={new Date()}
                        calendarContainer={({ children }) => (
                          <div className="p-2">{children}</div>
                        )}
                        renderCustomHeader={({
                          date,
                          decreaseMonth,
                          increaseMonth,
                          prevMonthButtonDisabled,
                          nextMonthButtonDisabled,
                        }) => (
                          <div className="flex items-center justify-between px-3 py-2 border-b">
                            <button
                              type="button"
                              onClick={decreaseMonth}
                              disabled={prevMonthButtonDisabled}
                              className="p-2 rounded-lg hover:bg-blue-100 text-gray-700 hover:text-blue-600 focus:outline-none focus:ring focus:ring-blue-200"
                              aria-label="Bulan sebelumnya"
                            >
                              <ChevronLeft size={20} strokeWidth={2.2} />
                            </button>
                            <span className="font-semibold text-gray-700">
                              {format(date, "MMMM yyyy", { locale: id })}
                            </span>
                            <button
                              type="button"
                              onClick={increaseMonth}
                              disabled={nextMonthButtonDisabled}
                              className="p-2 rounded-lg hover:bg-blue-100 text-gray-700 hover:text-blue-600 focus:outline-none focus:ring focus:ring-blue-200"
                              aria-label="Bulan berikutnya"
                            >
                              <ChevronRight size={20} strokeWidth={2.2} />
                            </button>
                          </div>
                        )}
                      />
                    </div>
                  )}
                  {errors.tanggal && <FancyError message={errors.tanggal[0]} />}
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
                    placeholder="HH:mm"
                    step="60"
                    inputMode="numeric"
                    className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 transition ${
                      errors.waktu
                        ? "border-red-500 focus:ring-red-300 animate-shake"
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  {errors.waktu && <FancyError message={errors.waktu[0]} />}
                </div>

                {/* Lokasi */}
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

                {/* Penyelenggara */}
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

                {/* Deskripsi */}
                <div className="md:col-span-2">
                  <label className="text-gray-700 font-medium mb-1 block">
                    Deskripsi
                  </label>
                  <textarea
                    name="deskripsi"
                    value={form.deskripsi}
                    onChange={handleChange}
                    className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 transition ${
                      errors.deskripsi
                        ? "border-red-500 focus:ring-red-300 animate-shake"
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    rows="4"
                    placeholder="Tuliskan deskripsi kegiatan..."
                  />
                  {errors.deskripsi && (
                    <FancyError message={errors.deskripsi[0]} />
                  )}
                </div>

                {/* Poster */}
                <div className="md:col-span-2">
                  <label className="text-gray-700 font-medium mb-1 block">
                    Poster Kegiatan
                  </label>
                  <div
                    className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer transition-colors ${
                      form.posterPreview
                        ? "border-gray-300"
                        : "border-gray-300 hover:border-blue-500 hover:bg-blue-50"
                    }`}
                    onClick={() =>
                      document.getElementById("posterInputEdit").click()
                    }
                  >
                    {!form.posterPreview && (
                      <>
                        <ImageIcon className="w-12 h-12 text-gray-400 mb-2" />
                        <p className="text-gray-500 text-sm text-center">
                          Klik atau seret file gambar ke sini
                        </p>
                      </>
                    )}

                    {form.posterPreview && (
                      <div className="relative w-full">
                        <img
                          src={form.posterPreview}
                          alt="Preview Poster"
                          className="max-h-64 w-full object-contain rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={handlePosterRemove}
                          className="absolute top-2 right-2 bg-red-500 p-1 rounded-full hover:bg-red-600 transition"
                          aria-label="Hapus poster"
                        >
                          <Trash2 className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    )}

                    <input
                      type="file"
                      id="posterInputEdit"
                      name="poster"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setForm((prev) => ({
                            ...prev,
                            poster: file,
                            posterPreview: URL.createObjectURL(file),
                            hapusPoster: false,
                          }));
                          setErrors((prev) => ({ ...prev, poster: null }));
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}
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
            {!loading && (
              <button
                type="button"
                onClick={() => {
                  const formEl = panelRef.current?.querySelector("form");
                  formEl?.dispatchEvent(
                    new Event("submit", { cancelable: true, bubbles: true })
                  );
                }}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
              >
                Simpan Perubahan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Reusable */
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
        className={`w-full border rounded-lg p-2.5 text-gray-800 bg-white focus:ring-2 transition ${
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
