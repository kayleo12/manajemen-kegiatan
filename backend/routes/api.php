<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\KegiatanController;
use App\Http\Controllers\AbsensiController;
use App\Http\Controllers\BeritaAcaraController;

/* Public */

Route::get('/absensi/kegiatan/{kegiatanId}', [AbsensiController::class, 'indexByKegiatan']);
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

Route::get('/kegiatan',         [KegiatanController::class, 'indexPublic']);
Route::get('/kegiatan/{id}',    [KegiatanController::class, 'showPublic']);
Route::post('/absensi',         [AbsensiController::class, 'store']);

/* Protected (admin) */
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout',  [AuthController::class, 'logout']);
    Route::get('/profile',  [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Kegiatan (admin)
    Route::get('/admin/kegiatan',           [KegiatanController::class, 'index']);
    Route::post('/kegiatan',                [KegiatanController::class, 'store']);
    Route::get('/kegiatan/{id}/admin',      [KegiatanController::class, 'show']);
    Route::put('/kegiatan/{id}',           [KegiatanController::class, 'update']);
    Route::delete('/kegiatan/{id}',         [KegiatanController::class, 'destroy']);

    // Absensi (admin, per kegiatan)
    Route::get('/absensi', [AbsensiController::class, 'index']);
    Route::get('/absensi/kegiatan/{id_kegiatan}',    [AbsensiController::class, 'indexByKegiatan']);

    // Berita Acara
    Route::get('/berita-acara',          [BeritaAcaraController::class, 'index']);
    Route::post('/berita-acara',         [BeritaAcaraController::class, 'store']);
    Route::get('/berita-acara/{id}',     [BeritaAcaraController::class, 'show']);
    Route::put('/berita-acara/{id}',     [BeritaAcaraController::class, 'update']);
    Route::delete('/berita-acara/{id}',  [BeritaAcaraController::class, 'destroy']);
    Route::post('/berita-acara/{id}/upload-foto', [BeritaAcaraController::class, 'uploadFoto']);
    Route::get('/berita-acara/{id}/export-pdf', [BeritaAcaraController::class, 'exportPdf']);
    Route::delete('/berita-acara-foto/{id}', [BeritaAcaraController::class, 'hapusFoto']);
});
