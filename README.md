# SI-ASRAMA

**Sistem Manajemen Terpadu Ma'had Aly & LKIM**

Platform digital untuk mengelola presensi, perizinan, pembayaran SPP, dan pelanggaran santri di lingkungan asrama.

## Tech Stack

- **Frontend:** [Next.js](https://nextjs.org) 16 (App Router, TypeScript)
- **Styling:** [Tailwind CSS](https://tailwindcss.com) v4
- **Backend & Database:** [Supabase](https://supabase.com) (PostgreSQL, Auth, Storage)
- **Hosting:** [Vercel](https://vercel.com)

## Fitur Utama

### Dashboard Pengelola (Administrator)
- Manajemen User (mahasiswa, pengurus)
- Manajemen Jadwal Ngaji & kegiatan
- Approval perizinan dengan bukti foto
- Manajemen keuangan SPP & verifikasi pembayaran
- Export laporan kehadiran & keuangan

### Dashboard Pengurus (Organisasi Mahasiswa)
- Manajemen kegiatan non-ngaji (rapat, roan, minat bakat)
- Sistem takzir (pelanggaran) dengan poin & bukti foto
- Monitoring sanksi

### Dashboard Mahasiswa
- Absensi digital dengan kamera (selfie) & GPS
- E-Permit (pengajuan izin) dengan upload bukti
- Keuangan mandiri (lihat tagihan & upload bukti bayar)
- Log pribadi (riwayat kehadiran & pelanggaran)

## Struktur Database

| Tabel | Deskripsi |
|---|---|
| `profiles` | Identitas user (Nama, NIM, Unit, Angkatan, Role) |
| `jadwal_kegiatan` | Jadwal kegiatan (Nama, Target Unit, Jam, Batas absen) |
| `presensi` | Bukti hadir (Status, Waktu, Foto, GPS) |
| `perizinan` | Data izin (Jenis, Bukti foto, Status approval) |
| `pembayaran_spp` | Data keuangan (Semester, Nominal, Bukti struk, Status) |
| `pelanggaran` | Data kedisiplinan (Nama pelanggaran, Poin, Bukti foto) |

## Cara Menjalankan

### Prasyarat
- Node.js 18+
- Akun Supabase (buat project baru di [supabase.com](https://supabase.com))

### Setup

1. Clone repository:
   ```bash
   git clone https://github.com/muhamatzaqy/si-asrama.git
   cd si-asrama
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Konfigurasi environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Supabase dashboard.

4. Jalankan migrasi database:
   - Buka SQL editor di Supabase dashboard
   - Jalankan SQL dari `supabase/migrations/00001_initial_schema.sql`

5. Jalankan development server:
   ```bash
   npm run dev
   ```

6. Buka [http://localhost:3000](http://localhost:3000)

### Build untuk Production

```bash
npm run build
npm run start
```

## Struktur Project

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Landing page
│   ├── login/              # Halaman login
│   ├── api/auth/           # Auth callback
│   └── dashboard/          # Dashboard (protected)
│       ├── users/          # Manajemen user (pengelola)
│       ├── jadwal/         # Manajemen jadwal (pengelola)
│       ├── perizinan/      # Approval perizinan (pengelola)
│       ├── keuangan/       # Keuangan SPP (pengelola + mahasiswa)
│       ├── laporan/        # Export laporan (pengelola)
│       ├── kegiatan/       # Kegiatan non-ngaji (pengurus)
│       ├── takzir/         # Sistem pelanggaran (pengurus)
│       ├── sanksi/         # Monitoring sanksi (pengurus)
│       ├── absensi/        # Absensi digital (mahasiswa)
│       ├── izin/           # E-Permit (mahasiswa)
│       └── log/            # Log pribadi (mahasiswa)
├── components/             # Reusable components
│   └── layout/             # Layout components (Sidebar)
├── lib/                    # Utility & Supabase clients
│   ├── supabase/           # Supabase client/server/middleware
│   └── utils.ts            # Helper functions
└── types/                  # TypeScript type definitions
```

## Deploy ke Vercel

1. Push repository ke GitHub
2. Import project di [Vercel](https://vercel.com)
3. Tambahkan environment variables di Vercel dashboard
4. Deploy otomatis setiap push ke branch main
