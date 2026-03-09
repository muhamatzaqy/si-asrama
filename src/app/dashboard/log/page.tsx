import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { Presensi, Pelanggaran } from "@/types/database";
import {
  BookOpen,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
} from "lucide-react";

const statusBadge: Record<string, { class: string; label: string }> = {
  HADIR: { class: "bg-green-100 text-green-700", label: "Hadir" },
  IZIN: { class: "bg-yellow-100 text-yellow-700", label: "Izin" },
  ALPHA: { class: "bg-red-100 text-red-700", label: "Alpha" },
};

export default async function LogPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch attendance and violations in parallel
  const [presensiRes, pelanggaranRes] = await Promise.all([
    supabase
      .from("presensi")
      .select("*, jadwal_kegiatan!presensi_jadwal_id_fkey(nama_kegiatan, tanggal)")
      .eq("mahasiswa_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("pelanggaran")
      .select("*")
      .eq("mahasiswa_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const presensi =
    (presensiRes.data as
      | (Presensi & {
          jadwal_kegiatan: { nama_kegiatan: string; tanggal: string } | null;
        })[]
      | null) ?? [];

  const pelanggaran = (pelanggaranRes.data as Pelanggaran[] | null) ?? [];

  const totalPoin = pelanggaran.reduce((sum, p) => sum + p.poin, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Log Pribadi</h1>
          <p className="mt-1 text-sm text-gray-500">
            Riwayat kehadiran dan pelanggaran Anda
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <BookOpen className="h-5 w-5" />
        </div>
      </div>

      {/* Summary card */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Total Kehadiran
          </p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {presensi.filter((p) => p.status === "HADIR").length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Total Alpha
          </p>
          <p className="mt-1 text-2xl font-bold text-red-600">
            {presensi.filter((p) => p.status === "ALPHA").length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Total Poin Pelanggaran
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${totalPoin > 0 ? "text-red-600" : "text-gray-900"}`}
          >
            {totalPoin}
          </p>
        </div>
      </div>

      {/* Attendance history */}
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Riwayat Kehadiran
        </h2>
        {presensi.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <Clock className="mx-auto h-8 w-8 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">
              Belum ada riwayat kehadiran.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Tanggal</th>
                    <th className="px-5 py-3 font-medium">Kegiatan</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {presensi.map((item) => {
                    const badge = statusBadge[item.status] ?? {
                      class: "bg-gray-100 text-gray-700",
                      label: item.status,
                    };
                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                          {item.jadwal_kegiatan?.tanggal
                            ? formatDate(item.jadwal_kegiatan.tanggal)
                            : "—"}
                        </td>
                        <td className="px-5 py-3 font-medium text-gray-900">
                          {item.jadwal_kegiatan?.nama_kegiatan ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.class}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                          {item.waktu_absen
                            ? new Date(item.waktu_absen).toLocaleTimeString(
                                "id-ID",
                                { hour: "2-digit", minute: "2-digit" }
                              )
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Violation history */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Riwayat Pelanggaran
        </h2>
        {pelanggaran.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertTriangle className="mx-auto h-8 w-8 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">
              Tidak ada catatan pelanggaran.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Tanggal</th>
                    <th className="px-5 py-3 font-medium">Pelanggaran</th>
                    <th className="px-5 py-3 font-medium">Poin</th>
                    <th className="px-5 py-3 font-medium">Sanksi</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pelanggaran.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                        {formatDate(item.created_at)}
                      </td>
                      <td className="px-5 py-3 font-medium text-gray-900">
                        {item.nama_pelanggaran}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                          {item.poin} poin
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {item.sanksi ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        {item.sanksi_selesai ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Selesai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                            <XCircle className="h-3.5 w-3.5" />
                            Belum
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
