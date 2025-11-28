import { useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../../api/api";
import SignatureCanvas from "react-signature-canvas";
import PublicLayout from "../../layouts/PublicLayout";

export default function AbsensiForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [nama, setNama] = useState("");
  const [opd, setOpd] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [nomorTelepon, setNomorTelepon] = useState("");
  const sigCanvas = useRef();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const clearSignature = () => sigCanvas.current?.clear();

  const validateForm = () => {
    const newErrors = {};
    if (!nama.trim()) newErrors.nama = "Nama wajib diisi.";
    if (!opd.trim()) newErrors.opd = "OPD/Instansi wajib diisi.";
    if (!jabatan.trim()) newErrors.jabatan = "Jabatan wajib diisi.";
    if (!nomorTelepon.trim())
      newErrors.nomorTelepon = "Nomor telepon wajib diisi.";
    if (!/^[0-9]{10,15}$/.test(nomorTelepon))
      newErrors.nomorTelepon = "Nomor telepon tidak valid.";
    if (sigCanvas.current?.isEmpty())
      newErrors.tandaTangan = "Tanda tangan wajib diisi.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage("");
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const tandaTangan = sigCanvas.current.getCanvas().toDataURL("image/png");
      await api.post("/absensi", {
        id_kegiatan: Number(id),
        nama,
        opd,
        jabatan,
        nomor_telepon: nomorTelepon,
        tanda_tangan: tandaTangan,
      });

      setSuccessMessage("Absensi berhasil dikirim!");
      setNama("");
      setOpd("");
      setJabatan("");
      setNomorTelepon("");
      clearSignature();

      setTimeout(() => {
        navigate("/", { replace: true });
      }, 1500);
    } catch (error) {
      console.error("Gagal mengirim absensi:", error);
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors || { form: "Data tidak valid." });
      } else {
        setErrors({ form: "Terjadi kesalahan. Silakan coba lagi." });
      }
    } finally {
      setLoading(false);
    }
  };

  const baseInput =
    "w-full rounded-lg border px-4 py-3 text-base text-gray-900 placeholder-gray-500 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400";
  const inputOk = `${baseInput} border-gray-300`;
  const inputErr = `${baseInput} border-red-500 ring-red-200 focus:ring-red-300 focus:border-red-400`;

  return (
    <PublicLayout>
      <style>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus {
          -webkit-text-fill-color: #111827;
          -webkit-box-shadow: 0 0 0px 1000px #ffffff inset;
          transition: background-color 9999s ease-in-out 0s;
        }
      `}</style>

      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg border border-gray-100 p-8 sm:p-10">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          Form Absensi Peserta
        </h2>

        {errors.form && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 border border-red-200">
            {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-medium text-gray-800 mb-1">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className={errors.nama ? inputErr : inputOk}
              placeholder="Masukkan nama lengkap"
              autoComplete="name"
            />
            {errors.nama && (
              <p className="text-red-600 text-sm mt-1">{errors.nama}</p>
            )}
          </div>

          <div>
            <label className="block font-medium text-gray-800 mb-1">
              OPD / Instansi <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={opd}
              onChange={(e) => setOpd(e.target.value)}
              className={errors.opd ? inputErr : inputOk}
              placeholder="Contoh: Diskominfosantik Prov. Kalteng"
              autoComplete="organization"
            />
            {errors.opd && (
              <p className="text-red-600 text-sm mt-1">{errors.opd}</p>
            )}
          </div>

          <div>
            <label className="block font-medium text-gray-800 mb-1">
              Jabatan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              className={errors.jabatan ? inputErr : inputOk}
              placeholder="Contoh: Staf IT / Kepala Seksi"
              autoComplete="organization-title"
            />
            {errors.jabatan && (
              <p className="text-red-600 text-sm mt-1">{errors.jabatan}</p>
            )}
          </div>

          <div>
            <label className="block font-medium text-gray-800 mb-1">
              Nomor Telepon <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={nomorTelepon}
              onChange={(e) => setNomorTelepon(e.target.value)}
              className={errors.nomorTelepon ? inputErr : inputOk}
              placeholder="Contoh: 081234567890"
              inputMode="numeric"
              autoComplete="tel"
            />
            {errors.nomorTelepon && (
              <p className="text-red-600 text-sm mt-1">{errors.nomorTelepon}</p>
            )}
          </div>

          <div>
            <label className="block font-medium text-gray-800 mb-2">
              Tanda Tangan <span className="text-red-500">*</span>
            </label>

            <div
              className={`rounded-lg ${
                errors.tandaTangan ? "ring-2 ring-red-300" : ""
              }`}
            >
              <SignatureCanvas
                ref={sigCanvas}
                penColor="#111827"
                canvasProps={{
                  width: 720,
                  height: 220,
                  className:
                    "sigCanvas w-full rounded-md bg-white border border-gray-300 shadow-inner",
                }}
              />
              {errors.tandaTangan && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.tandaTangan}
                </p>
              )}

              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={clearSignature}
                  className="text-sm font-medium text-blue-700 hover:text-blue-800"
                >
                  Bersihkan
                </button>
              </div>
            </div>
          </div>

          {successMessage && (
            <div className="mt-6 p-3 text-center rounded-lg bg-green-50 text-green-700 border border-green-200 animate-fade">
              {successMessage}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Link
              to={`/kegiatan/${id}`}
              className="flex-1 text-center bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg transition"
            >
              Kembali
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg shadow-md transition disabled:opacity-70"
            >
              {loading ? "Menyimpan..." : "Kirim Absensi"}
            </button>
          </div>
        </form>
      </div>
    </PublicLayout>
  );
}
