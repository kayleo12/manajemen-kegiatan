<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Absensi;
use Illuminate\Support\Facades\Storage;

class AbsensiController extends Controller
{
    // === PUBLIK: Kirim Absensi ===
    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'id_kegiatan'   => 'required|integer|exists:kegiatan,id_kegiatan',
                'nama'          => 'required|string|max:100',
                'opd'           => 'required|string|max:150',
                'jabatan'       => 'required|string|max:100',
                'nomor_telepon' => 'required|string|max:30',
                'tanda_tangan'  => 'required|string', // data URL: data:image/...;base64,xxxx
            ]);

            // === Parse data URL tanda tangan ===
            $dataUrl = $data['tanda_tangan'];

            if (!str_starts_with($dataUrl, 'data:image')) {
                return response()->json([
                    'message' => 'Format tanda tangan tidak valid.',
                    'errors'  => ['tanda_tangan' => ['Tanda tangan harus berupa data URL gambar.']],
                ], 422);
            }

            // Ambil MIME dari header data URL
            if (!preg_match('/^data:(image\/[a-z0-9\+\-\.]+);base64,/', $dataUrl, $m)) {
                return response()->json([
                    'message' => 'Header data URL tidak valid.',
                    'errors'  => ['tanda_tangan' => ['Tidak dapat membaca tipe gambar.']],
                ], 422);
            }

            $mime   = strtolower($m[1]); // contoh: image/jpeg
            $base64 = substr($dataUrl, strpos($dataUrl, ',') + 1);
            $binary = base64_decode($base64);

            if ($binary === false) {
                return response()->json([
                    'message' => 'Data tanda tangan rusak.',
                    'errors'  => ['tanda_tangan' => ['Base64 tidak valid.']],
                ], 422);
            }

            // === Izinkan hanya JPEG (dan opsional SVG) ===
            $ext = null;
            if ($mime === 'image/jpeg' || $mime === 'image/jpg') {
                $ext = 'jpg';
            } elseif ($mime === 'image/svg+xml') {
                $ext = 'svg';
            } else {
                // TOLAK PNG/WEBP/GIF agar tidak memicu error DomPDF
                return response()->json([
                    'message' => 'Format gambar tidak didukung.',
                    'errors'  => ['tanda_tangan' => ['Gunakan format JPEG (disarankan) atau SVG.']],
                ], 422);
            }

            $filename = 'signatures/' . uniqid('ttd_') . '.' . $ext;
            Storage::disk('public')->put($filename, $binary);

            // Simpan ke database
            $absen = Absensi::create([
                'id_kegiatan'   => $data['id_kegiatan'],
                'nama'          => $data['nama'],
                'opd'           => $data['opd'],
                'jabatan'       => $data['jabatan'],
                'nomor_telepon' => $data['nomor_telepon'],
                'tanda_tangan'  => $filename,
                'waktu_absen'   => now(),
            ]);

            return response()->json([
                'message' => 'Absensi berhasil disimpan',
                'data'    => $absen,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Terjadi kesalahan saat menyimpan absensi',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }


    // === ADMIN: Lihat semua absensi ===
    public function index(Request $request)
    {
        $query = Absensi::query()->orderByDesc('waktu_absen');

        if ($request->filled('id_kegiatan')) {
            $query->where('id_kegiatan', $request->integer('id_kegiatan'));
        }

        return response()->json($query->get());
    }

    // === ADMIN: Lihat absensi berdasarkan kegiatan ===
    public function indexByKegiatan($id_kegiatan)
    {
        $list = Absensi::where('id_kegiatan', $id_kegiatan)
            ->orderByDesc('waktu_absen')
            ->get();

        return response()->json($list);
    }
}
