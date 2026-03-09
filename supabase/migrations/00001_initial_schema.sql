-- ============================================================================
-- SI-ASRAMA: Dormitory Management System — Initial Schema
-- Migration: 00001_initial_schema.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper: trigger function to auto-update "updated_at" columns
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  nama       text    not null,
  nim        text    not null unique,
  unit       text    check (unit in ('mahadaly', 'lkim')),
  angkatan   integer not null,
  role       text    not null default 'mahasiswa'
             check (role in ('pengelola', 'pengurus', 'mahasiswa')),
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 2. JADWAL KEGIATAN
-- ============================================================================
create table public.jadwal_kegiatan (
  id              uuid primary key default gen_random_uuid(),
  nama_kegiatan   text not null,
  deskripsi       text,
  target_unit     text check (target_unit in ('mahadaly', 'lkim', 'semua')),
  jenis           text check (jenis in ('ngaji', 'rapat', 'roan', 'minat_bakat', 'lainnya')),
  tanggal         date not null,
  jam_mulai       time not null,
  jam_selesai     time not null,
  batas_absen     time not null,
  wajib_foto      boolean not null default false,
  created_by      uuid references public.profiles on delete set null,
  created_at      timestamptz not null default now()
);

-- ============================================================================
-- 3. PRESENSI
-- ============================================================================
create table public.presensi (
  id            uuid primary key default gen_random_uuid(),
  mahasiswa_id  uuid not null references public.profiles on delete cascade,
  jadwal_id     uuid not null references public.jadwal_kegiatan on delete cascade,
  status        text not null default 'ALPHA'
                check (status in ('HADIR', 'IZIN', 'ALPHA')),
  waktu_absen   timestamptz,
  foto_url      text,
  latitude      double precision,
  longitude     double precision,
  created_at    timestamptz not null default now(),

  unique (mahasiswa_id, jadwal_id)
);

-- ============================================================================
-- 4. PERIZINAN
-- ============================================================================
create table public.perizinan (
  id              uuid primary key default gen_random_uuid(),
  mahasiswa_id    uuid not null references public.profiles on delete cascade,
  jenis_izin      text not null,
  alasan          text not null,
  tanggal_mulai   date not null,
  tanggal_selesai date not null,
  bukti_foto_url  text,
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected')),
  approved_by     uuid references public.profiles on delete set null,
  catatan         text,
  created_at      timestamptz not null default now()
);

-- ============================================================================
-- 5. PEMBAYARAN SPP
-- ============================================================================
create table public.pembayaran_spp (
  id                  uuid primary key default gen_random_uuid(),
  mahasiswa_id        uuid not null references public.profiles on delete cascade,
  semester            text not null,
  nominal             integer not null,
  bukti_transfer_url  text,
  status              text not null default 'belum_bayar'
                      check (status in ('belum_bayar', 'menunggu_verifikasi', 'lunas')),
  verified_by         uuid references public.profiles on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger pembayaran_spp_updated_at
  before update on public.pembayaran_spp
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 6. PELANGGARAN
-- ============================================================================
create table public.pelanggaran (
  id                uuid primary key default gen_random_uuid(),
  mahasiswa_id      uuid not null references public.profiles on delete cascade,
  nama_pelanggaran  text not null,
  poin              integer not null default 0,
  bukti_foto_url    text,
  keterangan        text,
  sanksi            text,
  sanksi_selesai    boolean not null default false,
  dicatat_oleh      uuid not null references public.profiles on delete restrict,
  created_at        timestamptz not null default now()
);

-- ============================================================================
-- INDEXES on foreign-key columns
-- ============================================================================
create index idx_jadwal_kegiatan_created_by   on public.jadwal_kegiatan  (created_by);
create index idx_presensi_mahasiswa_id        on public.presensi         (mahasiswa_id);
create index idx_presensi_jadwal_id           on public.presensi         (jadwal_id);
create index idx_perizinan_mahasiswa_id       on public.perizinan        (mahasiswa_id);
create index idx_perizinan_approved_by        on public.perizinan        (approved_by);
create index idx_pembayaran_spp_mahasiswa_id  on public.pembayaran_spp   (mahasiswa_id);
create index idx_pembayaran_spp_verified_by   on public.pembayaran_spp   (verified_by);
create index idx_pelanggaran_mahasiswa_id     on public.pelanggaran      (mahasiswa_id);
create index idx_pelanggaran_dicatat_oleh     on public.pelanggaran      (dicatat_oleh);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on every table
alter table public.profiles        enable row level security;
alter table public.jadwal_kegiatan enable row level security;
alter table public.presensi        enable row level security;
alter table public.perizinan       enable row level security;
alter table public.pembayaran_spp  enable row level security;
alter table public.pelanggaran     enable row level security;

-- Helper: check if the current user has a specific role
create or replace function public.get_user_role()
returns text
language sql
security definer
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---- PROFILES ----
create policy "Authenticated users can read profiles"
  on public.profiles for select
  to authenticated using (true);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated using (auth.uid() = id);

-- ---- JADWAL KEGIATAN ----
create policy "Authenticated users can read jadwal_kegiatan"
  on public.jadwal_kegiatan for select
  to authenticated using (true);

create policy "Pengelola and pengurus can insert jadwal_kegiatan"
  on public.jadwal_kegiatan for insert
  to authenticated with check (public.get_user_role() in ('pengelola', 'pengurus'));

create policy "Pengelola and pengurus can update jadwal_kegiatan"
  on public.jadwal_kegiatan for update
  to authenticated using (public.get_user_role() in ('pengelola', 'pengurus'));

create policy "Pengelola can delete jadwal_kegiatan"
  on public.jadwal_kegiatan for delete
  to authenticated using (public.get_user_role() = 'pengelola');

-- ---- PRESENSI ----
create policy "Pengelola can read all presensi"
  on public.presensi for select
  to authenticated using (
    public.get_user_role() in ('pengelola', 'pengurus')
    or mahasiswa_id = auth.uid()
  );

create policy "Mahasiswa can insert own presensi"
  on public.presensi for insert
  to authenticated with check (mahasiswa_id = auth.uid());

create policy "Pengelola can update any presensi"
  on public.presensi for update
  to authenticated using (public.get_user_role() = 'pengelola');

-- ---- PERIZINAN ----
create policy "Users can read own or admins read all perizinan"
  on public.perizinan for select
  to authenticated using (
    public.get_user_role() = 'pengelola'
    or mahasiswa_id = auth.uid()
  );

create policy "Mahasiswa can insert own perizinan"
  on public.perizinan for insert
  to authenticated with check (mahasiswa_id = auth.uid());

create policy "Pengelola can update perizinan"
  on public.perizinan for update
  to authenticated using (public.get_user_role() = 'pengelola');

-- ---- PEMBAYARAN SPP ----
create policy "Users can read own or admins read all pembayaran_spp"
  on public.pembayaran_spp for select
  to authenticated using (
    public.get_user_role() = 'pengelola'
    or mahasiswa_id = auth.uid()
  );

create policy "Pengelola can insert pembayaran_spp"
  on public.pembayaran_spp for insert
  to authenticated with check (public.get_user_role() = 'pengelola');

create policy "Users can update own or admins update all pembayaran_spp"
  on public.pembayaran_spp for update
  to authenticated using (
    public.get_user_role() = 'pengelola'
    or mahasiswa_id = auth.uid()
  );

-- ---- PELANGGARAN ----
create policy "Users can read own or staff read all pelanggaran"
  on public.pelanggaran for select
  to authenticated using (
    public.get_user_role() in ('pengelola', 'pengurus')
    or mahasiswa_id = auth.uid()
  );

create policy "Pengurus and pengelola can insert pelanggaran"
  on public.pelanggaran for insert
  to authenticated with check (public.get_user_role() in ('pengelola', 'pengurus'));

create policy "Pengurus and pengelola can update pelanggaran"
  on public.pelanggaran for update
  to authenticated using (public.get_user_role() in ('pengelola', 'pengurus'));
