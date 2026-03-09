import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { JadwalKegiatan } from "@/types/database";
import { Calendar } from "lucide-react";

const jenisBadge: Record<string, string> = {
  rapat: "bg-blue-100 text-blue-700",
  roan: "bg-green-100 text-green-700",
  minat_bakat: "bg-purple-100 text-purple-700",
  lainnya: "bg-gray-100 text-gray-700",
};

const unitLabel: Record<string, string> = {
  mahadaly: "Ma'hadaly",
  lkim: "LKIM",
  semua: "Semua Unit",
};

export default async function KegiatanPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("jadwal_kegiatan")
    .select("*")
    .neq("jenis", "ngaji")
    .order("tanggal", { ascending: false });

  const kegiatan = (data as JadwalKegiatan[] | null) ?? [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Manajemen Kegiatan
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {kegiatan.length} kegiatan (non-ngaji)
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Calendar className="h-5 w-5" />
        </div>
      </div>

      {/* Content */}
      {kegiatan.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Calendar className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Belum ada kegiatan terjadwal.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {kegiatan.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-900">
                  {item.nama_kegiatan}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${jenisBadge[item.jenis] ?? "bg-gray-100 text-gray-700"}`}
                >
                  {item.jenis.replace("_", " ")}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-gray-600">
                <p>
                  <span className="font-medium text-gray-700">Target:</span>{" "}
                  {unitLabel[item.target_unit] ?? item.target_unit}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Tanggal:</span>{" "}
                  {formatDate(item.tanggal)}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Waktu:</span>{" "}
                  {item.jam_mulai.slice(0, 5)} – {item.jam_selesai.slice(0, 5)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
