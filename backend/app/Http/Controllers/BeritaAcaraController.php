<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use App\Models\BeritaAcara;
use App\Models\BeritaAcaraFoto;
use App\Models\Absensi;
use Barryvdh\DomPDF\Facade\Pdf;


class BeritaAcaraController extends Controller
{
    /** LIST */
    public function index()
    {
        $data = BeritaAcara::with(['kegiatan', 'admin', 'foto'])
            ->orderByDesc('id_berita_acara')
            ->get();

        return response()->json($data);
    }

    /** CREATE (semua foto harus sudah JPEG dari FE) */
    public function store(Request $request)
    {
        // 1. Validasi sesuai form React
        $data = $request->validate([
            'id_kegiatan' => 'required|integer|exists:kegiatan,id_kegiatan',
            'notulis'     => 'nullable|string|max:150',
            'notulensi'   => 'nullable|string',
            'tanggapan'   => 'nullable|string',
            'foto'        => 'nullable|array',
            'foto.*'      => 'nullable|image|mimes:jpeg,jpg|max:4096',
        ]);

        // Kalau kamu pakai relasi admin, bisa tambahkan id_admin di sini
        // mis: dari auth() atau dari request
        $data['id_admin'] = $request->user()->id_admin ?? $request->input('id_admin');

        // 2. Buat record berita acara
        $ba = BeritaAcara::create([
            'id_kegiatan' => $data['id_kegiatan'],
            'id_admin'    => $data['id_admin'] ?? null,
            'notulis'     => $data['notulis']   ?? null,
            'notulensi'   => $data['notulensi'] ?? null,
            'tanggapan'   => $data['tanggapan'] ?? null,
        ]);

        // 3. Simpan foto dokumentasi (kalau ada)
        if ($request->hasFile('foto')) {
            foreach ($request->file('foto') as $file) {
                $path = $file->store('berita-foto', 'public');

                BeritaAcaraFoto::create([
                    'id_berita_acara' => $ba->id_berita_acara,
                    'file_path'       => $path,
                    'keterangan'      => 'Dokumentasi',
                ]);
            }
        }

        return response()->json([
            'message' => 'Berita acara berhasil dibuat.',
            'data'    => $ba->load(['kegiatan', 'admin', 'foto']),
        ], 201);
    }
    /** SHOW */
    public function show($id)
    {
        $ba = BeritaAcara::with(['kegiatan', 'admin', 'foto', 'absensi'])->find($id);
        if (!$ba) return response()->json(['message' => 'Berita acara tidak ditemukan.'], 404);

        $ba->foto->transform(function ($f) {
            $f->url = asset('storage/' . $f->file_path);
            return $f;
        });

        return response()->json($ba);
    }

    /** UPDATE (tambahan foto harus JPEG) */
    public function update(Request $request, $id)
    {
        $ba = BeritaAcara::find($id);
        if (!$ba) return response()->json(['message' => 'Berita acara tidak ditemukan.'], 404);

        $data = $request->validate([
            'notulis'   => 'nullable|string|max:150',
            'notulensi' => 'nullable|string',
            'tanggapan' => 'nullable|string',
            'foto'      => 'nullable|array',
            'foto.*'    => 'nullable|image|mimes:jpeg,jpg|max:4096',
        ]);

        $ba->update($data);

        if ($request->hasFile('foto')) {
            foreach ($request->file('foto') as $file) {
                $path = $file->store('berita-foto', 'public');
                BeritaAcaraFoto::create([
                    'id_berita_acara' => $ba->id_berita_acara,
                    'file_path'       => $path,
                    'keterangan'      => 'Dokumentasi',
                ]);
            }
        }

        return response()->json([
            'message' => 'Berita acara berhasil diperbarui.',
            'data'    => $ba->load(['kegiatan', 'admin', 'foto']),
        ]);
    }

    /** DELETE */
    public function destroy($id)
    {
        $ba = BeritaAcara::with('foto')->find($id);
        if (!$ba) return response()->json(['message' => 'Berita acara tidak ditemukan.'], 404);

        foreach ($ba->foto as $f) {
            if ($f->file_path && Storage::disk('public')->exists($f->file_path)) {
                Storage::disk('public')->delete($f->file_path);
            }
            $f->delete();
        }
        $ba->delete();

        return response()->json(['message' => 'Berita acara berhasil dihapus.']);
    }

    /** UPLOAD FOTO TAMBAHAN (JPEG-only) */
    public function uploadFoto(Request $request, $id)
    {
        $request->validate([
            'foto'   => 'required|array',
            'foto.*' => 'required|image|mimes:jpeg,jpg|max:4096',
        ]);
        $ba = BeritaAcara::findOrFail($id);

        $saved = [];
        foreach ($request->file('foto') as $file) {
            $path = $file->store('berita-foto', 'public');
            $saved[] = BeritaAcaraFoto::create([
                'id_berita_acara' => $ba->id_berita_acara,
                'file_path'       => $path,
                'keterangan'      => 'Dokumentasi',
            ]);
        }

        return response()->json(['message' => 'Foto berhasil diunggah.', 'data' => $saved]);
    }

    /** EXPORT PDF — (opsional) pakai langsung JPEG yang ada */
    public function exportPdf($id)
    {
        @set_time_limit(120);
        @ini_set('memory_limit', '512M');

        $ba = BeritaAcara::with(['kegiatan', 'admin', 'foto'])->find($id);
        if (!$ba) {
            return response()->json(['message' => 'Berita acara tidak ditemukan'], 404);
        }

        // Ambil absensi peserta
        $absensi = Absensi::where('id_kegiatan', $ba->id_kegiatan)->get();

        // === Siapkan tanda tangan (TTD) untuk setiap absensi ===
        foreach ($absensi as $a) {
            $a->ttd_data_uri   = null;
            $a->ttd_svg_inline = null;

            if (empty($a->tanda_tangan)) {
                continue;
            }

            if (is_string($a->tanda_tangan) && str_starts_with($a->tanda_tangan, 'data:image/')) {
                if (preg_match('#^data:image/(png|jpeg);base64,#i', $a->tanda_tangan)) {
                    $a->ttd_data_uri = $a->tanda_tangan;
                }
                continue;
            }

            $path = Storage::disk('public')->path($a->tanda_tangan);
            if (!is_file($path) || !is_readable($path)) {
                continue;
            }

            $mime = strtolower(@mime_content_type($path) ?: '');
            $bin  = @file_get_contents($path);
            if ($bin === false) {
                continue;
            }

            if (in_array($mime, ['image/jpeg', 'image/jpg', 'image/png'])) {
                $a->ttd_data_uri = 'data:' . $mime . ';base64,' . base64_encode($bin);
            } elseif ($mime === 'image/svg+xml') {

                $a->ttd_svg_inline = $bin;
            }
        }

        $fotoMap = [];
        foreach ($ba->foto as $f) {
            $path = Storage::disk('public')->path($f->file_path);
            $dataUri = null;
            if (is_file($path) && is_readable($path)) {
                $bin = @file_get_contents($path);
                if ($bin !== false) {
                    $dataUri = 'data:image/jpeg;base64,' . base64_encode($bin);
                }
            }
            $fotoMap[] = ['data_uri' => $dataUri, 'keterangan' => $f->keterangan];
        }

        $html = view('pdf.berita_acara', [
            'ba'      => $ba,
            'absensi' => $absensi,
            'fotoMap' => $fotoMap,
        ])->render();

        $pdf = Pdf::loadHTML($html)->setPaper('A4', 'portrait');
        $safeTitle = preg_replace('/[^\pL\pN\-_ ]+/u', '_', $ba->kegiatan->judul_kegiatan ?? 'Rapat');
        return $pdf->download('Berita_Acara_' . $safeTitle . '.pdf');
    }
}
