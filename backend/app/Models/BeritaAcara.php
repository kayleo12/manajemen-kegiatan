<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BeritaAcara extends Model
{
    protected $table = 'berita_acara';
    protected $primaryKey = 'id_berita_acara';
    public $incrementing = true;
    protected $keyType = 'int';

    protected $fillable = ['id_kegiatan', 'id_admin', 'notulis', 'notulensi', 'tanggapan'];

    public function kegiatan()
    {
        return $this->belongsTo(Kegiatan::class, 'id_kegiatan', 'id_kegiatan');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'id_admin', 'id_admin');
    }

    public function foto()
    {
        return $this->hasMany(BeritaAcaraFoto::class, 'id_berita_acara', 'id_berita_acara');
    }

    public function absensi()
    {
        return $this->hasMany(Absensi::class, 'id_kegiatan', 'id_kegiatan');
    }
}
