export type UserRole = "pengelola" | "pengurus" | "mahasiswa";
export type Unit = "mahadaly" | "lkim";
export type PresensiStatus = "HADIR" | "IZIN" | "ALPHA";
export type ApprovalStatus = "pending" | "approved" | "rejected";
export type PaymentStatus = "belum_bayar" | "menunggu_verifikasi" | "lunas";

export interface Profile {
  id: string;
  nama: string;
  nim: string;
  unit: Unit;
  angkatan: number;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface JadwalKegiatan {
  id: string;
  nama_kegiatan: string;
  deskripsi: string | null;
  target_unit: Unit | "semua";
  jenis: "ngaji" | "rapat" | "roan" | "minat_bakat" | "lainnya";
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  batas_absen: string;
  wajib_foto: boolean;
  created_by: string;
  created_at: string;
}

export interface Presensi {
  id: string;
  mahasiswa_id: string;
  jadwal_id: string;
  status: PresensiStatus;
  waktu_absen: string | null;
  foto_url: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  // joined fields
  profiles?: Profile;
  jadwal_kegiatan?: JadwalKegiatan;
}

export interface Perizinan {
  id: string;
  mahasiswa_id: string;
  jenis_izin: string;
  alasan: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  bukti_foto_url: string | null;
  status: ApprovalStatus;
  approved_by: string | null;
  catatan: string | null;
  created_at: string;
  // joined
  profiles?: Profile;
}

export interface PembayaranSpp {
  id: string;
  mahasiswa_id: string;
  semester: string;
  nominal: number;
  bukti_transfer_url: string | null;
  status: PaymentStatus;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
  // joined
  profiles?: Profile;
}

export interface Pelanggaran {
  id: string;
  mahasiswa_id: string;
  nama_pelanggaran: string;
  poin: number;
  bukti_foto_url: string | null;
  keterangan: string | null;
  sanksi: string | null;
  sanksi_selesai: boolean;
  dicatat_oleh: string;
  created_at: string;
  // joined
  profiles?: Profile;
}
