<?php

namespace App\Http\Controllers;

use App\Models\Kegiatan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class KegiatanController extends Controller
{
    public function index()
    {
        $kegiatan = Kegiatan::orderBy('tanggal', 'desc')
            ->get()
            ->map(function ($item) {
                $item->poster_url = $item->poster ? asset('storage/' . $item->poster) : null;
                return $item;
            });

        return response()->json($kegiatan);
    }

    public function show($id)
    {
        $kegiatan = Kegiatan::findOrFail($id);
        $kegiatan->poster_url = $kegiatan->poster ? asset('storage/' . $kegiatan->poster) : null;

        return response()->json($kegiatan);
    }

    public function indexPublic()
    {
        // Opsional: tampilkan yang Publish dan tanggal >= hari ini
        $today = now()->startOfDay();

        $kegiatan = Kegiatan::where('is_published', 'Publish')
            // ->whereDate('tanggal', '>=', $today) // aktifkan jika mau hanya hari ini & mendatang
            ->orderBy('tanggal', 'asc')
            ->get()
            ->map(function ($item) {
                $item->poster_url = $item->poster ? asset('storage/' . $item->poster) : null;
                return $item;
            });

        return response()->json($kegiatan);
    }

    public function showPublic($id)
    {
        $kegiatan = Kegiatan::where('id_kegiatan', $id)
            ->where('is_published', 'Publish')
            ->firstOrFail();

        $kegiatan->poster_url = $kegiatan->poster ? asset('storage/' . $kegiatan->poster) : null;

        return response()->json($kegiatan);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul_kegiatan' => 'required|string|max:255',
            'tanggal'        => 'required|date_format:Y-m-d',
            'waktu'          => 'nullable|date_format:H:i',
            'lokasi'         => 'nullable|string|max:255',
            'penyelenggara'  => 'nullable|string|max:255',
            'deskripsi'      => 'nullable|string',
            'id_admin'       => 'required|integer',
            'poster'         => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_published'   => 'sometimes|in:Publish,Private', // enum validation
        ]);

        if (!array_key_exists('is_published', $validated)) {
            $validated['is_published'] = 'Private'; // default
        }

        if ($request->hasFile('poster')) {
            $validated['poster'] = $request->file('poster')->store('posters', 'public');
        }

        $kegiatan = Kegiatan::create($validated);

        return response()->json([
            'message' => 'Kegiatan berhasil ditambahkan',
            'data'    => $kegiatan,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $kegiatan = Kegiatan::findOrFail($id);

        try {
            $validated = $request->validate([
                'judul_kegiatan' => 'sometimes|nullable|string|max:255',
                'tanggal'        => 'sometimes|nullable|date',
                'waktu'          => 'sometimes|nullable|string',
                'lokasi'         => 'sometimes|nullable|string|max:255',
                'penyelenggara'  => 'sometimes|nullable|string|max:255',
                'deskripsi'      => 'sometimes|nullable|string',
                'poster'         => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
                'hapusPoster'    => 'sometimes|nullable|boolean',
                'is_published'   => 'sometimes|in:Publish,Private', // enum validation
            ]);

            // update field biasa
            foreach (['judul_kegiatan', 'tanggal', 'lokasi', 'penyelenggara', 'deskripsi'] as $field) {
                if ($request->has($field)) {
                    $val = $request->input($field);
                    if ($val !== null && $val !== '') {
                        $kegiatan->$field = $val;
                    }
                }
            }

            // waktu
            if ($request->has('waktu')) {
                $raw = $request->input('waktu');
                if ($raw && preg_match('/^\d{2}:\d{2}/', $raw)) {
                    $kegiatan->waktu = substr($raw, 0, 5);
                } elseif ($raw) {
                    $kegiatan->waktu = Carbon::parse($raw)->format('H:i');
                }
            }

            // enum publish
            if ($request->has('is_published')) {
                $val = $request->input('is_published');
                $kegiatan->is_published = in_array($val, ['Publish', 'Private'])
                    ? $val
                    : 'Private';
            }

            // hapus poster
            if ($request->boolean('hapusPoster')) {
                if ($kegiatan->poster && Storage::disk('public')->exists($kegiatan->poster)) {
                    Storage::disk('public')->delete($kegiatan->poster);
                }
                $kegiatan->poster = null;
            }

            // upload poster baru
            if ($request->hasFile('poster')) {
                if ($kegiatan->poster && Storage::disk('public')->exists($kegiatan->poster)) {
                    Storage::disk('public')->delete($kegiatan->poster);
                }

                $file = $request->file('poster');
                $filename = time() . '_' . $file->getClientOriginalName();
                $file->storeAs('posters', $filename, 'public');
                $kegiatan->poster = 'posters/' . $filename;
            }

            $kegiatan->save();

            $kegiatan->poster_url = $kegiatan->poster
                ? asset('storage/' . $kegiatan->poster)
                : null;

            return response()->json([
                'message' => 'Kegiatan berhasil diperbarui',
                'data'    => $kegiatan,
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Error update kegiatan: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json([
                'message' => 'Gagal memperbarui kegiatan',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function destroy($id)
    {
        $kegiatan = Kegiatan::findOrFail($id);
        $kegiatan->delete();

        return response()->json(['message' => 'Kegiatan berhasil dihapus']);
    }
}
