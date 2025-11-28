<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BeritaAcaraFoto extends Model
{
    protected $table = 'berita_acara_foto';
    protected $primaryKey = 'id';
    public $incrementing = true;
    protected $keyType = 'int';

    protected $fillable = ['id_berita_acara', 'file_path', 'keterangan'];

    public function beritaAcara()
    {
        return $this->belongsTo(BeritaAcara::class, 'id_berita_acara', 'id_berita_acara');
    }
}
