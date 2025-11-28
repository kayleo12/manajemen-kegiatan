<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;

class Admin extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'admins';
    protected $primaryKey = 'id_admin';
    public $incrementing = true;
    protected $keyType = 'int';

    protected $fillable = ['nama', 'email', 'password', 'role', 'remember_token'];
    protected $hidden   = ['password', 'remember_token'];

    // Relasi
    public function kegiatan()
    {
        return $this->hasMany(Kegiatan::class, 'id_admin', 'id_admin');
    }

    public function beritaAcara()
    {
        return $this->hasMany(BeritaAcara::class, 'id_admin', 'id_admin');
    }
}
