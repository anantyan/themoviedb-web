# Panduan Penggantian API Key — CineAtlas (`themoviedb-web`)

Aplikasi ini tidak menampilkan tombol atau modal API Key di UI. Kunci API TMDB disuntikkan saat proses build statis melalui **GitHub Actions Secret** (untuk GitHub Pages) atau `.env.local` (untuk pengembangan lokal):

- `VITE_TMDB_API_KEY`: mendukung **TMDB v3 API Key** (32-karakter hex) maupun **TMDB v4 Read Access Token** (`eyJ...`). Klien mendeteksi jenis token secara otomatis.
- Jika variabel ini kosong saat build, aplikasi tetap aman berjalan dalam **Curated Preview Mode**.

---

## 1. Mengganti Key via GitHub Actions Secrets (Produksi / GitHub Pages)

Saat Anda merotasi API key TMDB Anda:

### A. Melalui GitHub Web UI
1. Buka repositori `anantyan/themoviedb-web` di GitHub.
2. Buka **Settings** → **Secrets and variables** → **Actions**.
3. Klik ikon edit pada secret **`VITE_TMDB_API_KEY`** (atau **New repository secret**).
4. Tempelkan API key v3 atau Bearer token v4 yang baru, lalu klik **Update secret**.
5. Buka tab **Actions** → pilih **CI & Deploy GitHub Pages** → klik **Run workflow** (`main`) agar bundle statis GitHub Pages ter-build ulang memakai key baru.

### B. Melalui GitHub CLI (`gh`)
```bash
echo "TMDB_KEY_BARU_ANDA" | gh secret set VITE_TMDB_API_KEY --repo anantyan/themoviedb-web
gh workflow run ci-deploy.yml --repo anantyan/themoviedb-web
```

---

## 2. Pengembangan Lokal (`.env.local`)

File `.env.local` diabaikan oleh `.gitignore` agar key pribadi tidak pernah masuk Git:

```bash
cp .env.example .env.local
# Isi VITE_TMDB_API_KEY di .env.local
npm run dev
```
