// src/utils/image.js
const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000";

/**
 * Normalisasi sumber poster menjadi URL gambar yang valid & absolut.
 * Prioritas:
 * 1) poster_url (sudah absolut dari backend accessor)
 * 2) poster (string di DB), akan diprefix ke /storage/posters/
 */
export function getPosterSrc(item) {
  // 1) Gunakan poster_url jika ada
  if (item?.poster_url) {
    // Jika sudah http/https → pakai langsung
    if (item.poster_url.startsWith("http")) return item.poster_url;
    // Jika mulai dengan "/" → prefix domain backend
    if (item.poster_url.startsWith("/")) return `${API_BASE}${item.poster_url}`;
    // Jika string biasa → prefix seperti poster
    return `${API_BASE}/storage/${
      item.poster_url.startsWith("posters/")
        ? item.poster_url
        : `posters/${item.poster_url}`
    }`;
  }

  // 2) Fallback ke poster (path di DB)
  if (item?.poster) {
    if (item.poster.startsWith("http")) return item.poster;
    if (item.poster.startsWith("/")) return `${API_BASE}${item.poster}`;
    return `${API_BASE}/storage/${
      item.poster.startsWith("posters/")
        ? item.poster
        : `posters/${item.poster}`
    }`;
  }

  // 3) Tidak ada apapun → null
  return null;
}
