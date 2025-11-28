{{-- resources/views/pdf/berita_acara.blade.php --}}
@php
    use Carbon\Carbon;
    Carbon::setLocale('id');
    setlocale(LC_TIME, 'id_ID.UTF-8');
@endphp

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Berita Acara</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.6;
            margin: 30px;
            color: #000;
        }
        h2 {
            text-align: center;
            margin: 0;
        }
        .kop {
            text-align: center;
            border-bottom: 3px solid #151414;
            padding-bottom: 10px;
            margin-top: -30px;
            margin-bottom: 20px;
        }

        /* Jarak judul NOTULEN RAPAT */
        h3 {
            text-align: center;
            margin: 18px 0 15px; /* jarak atas lebih besar */
        }

        .kop h2 { font-size: 14pt; margin-bottom: 4px; }
        .kop h3 { font-size: 12pt; margin-bottom: 2px; }
        .kop p  { font-size: 10pt; margin: 2px 0; }

        .table-info { width: 100%; border-collapse: collapse; }
        .table-info td { padding: 4px 8px; vertical-align: top; }

        .judul-section {
            font-weight: bold;
            margin-top: 18px;
            margin-bottom: 8px;
            text-transform: uppercase;
            display: inline-block;
        }
        .section p { margin: 4px 0; text-align: justify; }

        table.absensi { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
        table.absensi th, table.absensi td {
            border: 1px solid #444; padding: 6px; text-align: left; vertical-align: middle;
        }
        table.absensi th { background: #f5f5f5; text-align: center; }

        .foto-section { margin-top: 12px; clear: both; }
        .galeri-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        .galeri-table td { width: 33.33%; text-align: center; padding: 6px; vertical-align: top; }
        .galeri-item { display: block; page-break-inside: avoid; }
        .galeri-item img {
            display: block; max-width: 100%; height: auto; border: 1px solid #ccc; border-radius: 4px;
        }
        .caption { font-size: 10px; margin-top: 4px; }

        .tanda-tangan { margin-top: 60px; width: 100%; }
        .tanda-tangan td { width: 50%; text-align: center; vertical-align: top; }
        .ttd-img { width: 120px; height: auto; margin-top: 10px; }
        .ttd-svg { width: 120px; margin: 10px auto 0; }
        .ttd-svg svg { width: 120px; height: auto; }
    </style>
</head>
<body>

<div class="kop">
    <img src="{{ public_path('storage/image.jpg') }}" style="width:100%; max-width:900px;">
</div>

    <h3>NOTULEN RAPAT</h3>

    <!-- Informasi Kegiatan -->
    <table class="table-info">
        <tr>
            <td style="width:25%;">Hari</td>
            <td>: {{ Carbon::parse($ba->kegiatan->tanggal ?? now())->translatedFormat('l') }}</td>
        </tr>
        <tr>
            <td>Tanggal</td>
            <td>: {{ Carbon::parse($ba->kegiatan->tanggal ?? now())->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td>Waktu</td>
            <td>: Pukul {{ $ba->kegiatan->waktu ?? '09:00' }} WIB - Selesai</td>
        </tr>
        <tr>
            <td>Tempat</td>
            <td>: {{ $ba->kegiatan->lokasi ?? '-' }}</td>
        </tr>
        <tr>
            <td>Acara</td>
            <td>: {{ $ba->kegiatan->judul_kegiatan ?? '-' }}</td>
        </tr>
        <tr>
            <td>Penyelenggara</td>
            <td>: {{ $ba->kegiatan->penyelenggara ?? 'Diskominfosantik Prov. Kalteng' }}</td>
        </tr>
        <tr>
            <td>Peserta Rapat</td>
            <td>: Daftar Hadir Terlampir</td>
        </tr>
    </table>

    <!-- Notulensi -->
    <div class="section">
        <div class="judul-section">Hasil Rapat:</div>
        <p>{!! nl2br(e($ba->notulensi ?? '-')) !!}</p>
    </div>

    <!-- Rekomendasi -->
    <div class="section">
        <div class="judul-section">Rekomendasi / Tindak Lanjut:</div>
        <p>{!! nl2br(e($ba->tanggapan ?? '-')) !!}</p>
    </div>

    <!-- Daftar Hadir -->
    @if(isset($absensi) && $absensi->count())
        <div class="section">
            <div class="judul-section">Daftar Hadir:</div>
            <table class="absensi">
                <thead>
                    <tr>
                        <th>No</th>
                        <th>Nama</th>
                        <th>Jabatan</th>
                        <th>OPD</th>
                        <th>Nomor Telepon</th>
                        <th>Tanda Tangan</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($absensi as $i => $a)
                        <tr>
                            <td style="text-align:center;">{{ $i + 1 }}</td>
                            <td>{{ $a->nama }}</td>
                            <td>{{ $a->jabatan }}</td>
                            <td>{{ $a->opd }}</td>
                            <td>{{ $a->nomor_telepon }}</td>
                            <td style="text-align:center;">
                                {{-- Prioritas: SVG inline; fallback: JPEG/PNG base64 --}}
                                @if(!empty($a->ttd_svg_inline))
                                    <div class="ttd-svg">{!! $a->ttd_svg_inline !!}</div>
                                @elseif(!empty($a->ttd_data_uri))
                                    <img src="{{ $a->ttd_data_uri }}" class="ttd-img" alt="TTD">
                                @else
                                    -
                                @endif
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif

    <!-- Dokumentasi -->
    @if(!empty($fotoMap))
        <div class="section foto-section">
            <div class="judul-section">Dokumentasi Kegiatan:</div>
            @php $rows = array_chunk($fotoMap, 3); @endphp
            <table class="galeri-table">
                <tbody>
                    @foreach($rows as $row)
                        <tr>
                            @foreach($row as $it)
                                <td>
                                    @if(!empty($it['data_uri']))
                                        <div class="galeri-item">
                                            <img src="{{ $it['data_uri'] }}" alt="Foto Dokumentasi">
                                            @if(!empty($it['keterangan']))
                                                <div class="caption">{{ $it['keterangan'] }}</div>
                                            @endif
                                        </div>
                                    @else
                                        <div class="caption">[Gambar tidak ditemukan]</div>
                                    @endif
                                </td>
                            @endforeach
                            @for ($i = count($row); $i < 3; $i++)
                                <td></td>
                            @endfor
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif

    <!-- Tanda Tangan Penutup -->
    <table class="tanda-tangan">
        <tr>
            <td></td>
            <td>
                Notulis,<br><br><br><br>
                <b><u>{{ $ba->notulis ?? '..................................' }}</u></b>
            </td>
        </tr>
    </table>

</body>
</html>
