import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { Perizinan } from "@/types/database";
import { Shield, ExternalLink } from "lucide-react";

const statusBadge: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const statusLabel: Record<string, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};

export default async function PerizinanPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("perizinan")
    .select("*, profiles!perizinan_mahasiswa_id_fkey(nama, nim)")
    .order("created_at", { ascending: false });

  const perizinanList = (data as (Perizinan & { profiles: { nama: string; nim: string } | null })[] | null) ?? [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Approval Perizinan
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {perizinanList.length} pengajuan izin
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-yellow-50 text-yellow-600">
          <Shield className="h-5 w-5" />
        </div>
      </div>

      {/* Content */}
      {perizinanList.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Shield className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Belum ada pengajuan perizinan.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {perizinanList.map((izin) => (
            <div
              key={izin.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="truncate font-semibold text-gray-900">
                      {izin.profiles?.nama ?? "—"}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge[izin.status] ?? "bg-gray-100 text-gray-700"}`}
                    >
                      {statusLabel[izin.status] ?? izin.status}
                    </span>
                  </div>
                  {izin.profiles?.nim && (
                    <p className="mt-0.5 text-xs text-gray-400">
                      {izin.profiles.nim}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                <p>
                  <span className="font-medium text-gray-700">Jenis:</span>{" "}
                  <span className="capitalize">
                    {izin.jenis_izin.replace("_", " ")}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-gray-700">Alasan:</span>{" "}
                  {izin.alasan}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Periode:</span>{" "}
                  {formatDate(izin.tanggal_mulai)} –{" "}
                  {formatDate(izin.tanggal_selesai)}
                </p>
                {izin.catatan && (
                  <p>
                    <span className="font-medium text-gray-700">Catatan:</span>{" "}
                    {izin.catatan}
                  </p>
                )}
              </div>

              {izin.bukti_foto_url && (
                <a
                  href={izin.bukti_foto_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Lihat Bukti Foto
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
