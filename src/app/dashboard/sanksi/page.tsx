import { createClient } from "@/lib/supabase/server";
import type { Pelanggaran } from "@/types/database";
import { Shield } from "lucide-react";

function daysSince(dateStr: string): number {
  const created = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - created.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function poinColor(poin: number): string {
  if (poin >= 10) return "bg-red-100 text-red-700";
  if (poin >= 5) return "bg-orange-100 text-orange-700";
  return "bg-yellow-100 text-yellow-700";
}

export default async function SanksiPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("pelanggaran")
    .select("*, profiles!pelanggaran_mahasiswa_id_fkey(nama, nim)")
    .eq("sanksi_selesai", false)
    .order("created_at", { ascending: false });

  const pending =
    (data as
      | (Pelanggaran & { profiles: { nama: string; nim: string } | null })[]
      | null) ?? [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Monitoring Sanksi
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {pending.length} sanksi belum diselesaikan
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Shield className="h-5 w-5" />
        </div>
      </div>

      {/* Content */}
      {pending.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Shield className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Tidak ada sanksi yang belum diselesaikan.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pending.map((item) => {
            const days = daysSince(item.created_at);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                {/* Student name & poin */}
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {item.profiles?.nama ?? "—"}
                    </h3>
                    <p className="text-xs text-gray-400">
                      {item.profiles?.nim ?? "—"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${poinColor(item.poin)}`}
                  >
                    {item.poin} poin
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-1.5 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-gray-700">
                      Pelanggaran:
                    </span>{" "}
                    {item.nama_pelanggaran}
                  </p>
                  <p>
                    <span className="font-medium text-gray-700">Sanksi:</span>{" "}
                    {item.sanksi ?? "Belum ditentukan"}
                  </p>
                </div>

                {/* Days since */}
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="text-xs text-gray-400">Durasi</span>
                  <span
                    className={`text-xs font-medium ${days >= 7 ? "text-red-600" : "text-gray-600"}`}
                  >
                    {days} hari sejak pelanggaran
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
