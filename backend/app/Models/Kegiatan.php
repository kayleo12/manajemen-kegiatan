<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Kegiatan extends Model
{
    protected $table = 'kegiatan';
    protected $primaryKey = 'id_kegiatan';
    public $incrementing = true;
    protected $keyType = 'int';

    protected $fillable = [
        'id_admin',
        'judul_kegiatan',
        'tanggal',
        'waktu',
        'lokasi',
        'penyelenggara',
        'deskripsi',
        'poster',
        'is_published'
    ];

    public function getIsPublishedAttribute($value)
    {
        if ($value === 'Publish' || $value === 'Private') {
            return $value;
        }
        return 'Private';
    }

    /**
     * Mutator: ubah input boolean ke Enum saat disimpan
     */
    public function setIsPublishedAttribute($value)
    {
        if ($value === true || $value === 'Publish' || $value === 1 || $value === '1') {
            $this->attributes['is_published'] = 'Publish';
        } else {
            $this->attributes['is_published'] = 'Private';
        }
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'id_admin', 'id_admin');
    }

    public function absensi()
    {
        return $this->hasMany(Absensi::class, 'kegiatan_id', 'id_kegiatan');
    }

    public function beritaAcara()
    {
        return $this->hasMany(BeritaAcara::class, 'kegiatan_id', 'id_kegiatan');
    }
}
