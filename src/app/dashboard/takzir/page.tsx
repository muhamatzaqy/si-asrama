import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { Pelanggaran } from "@/types/database";
import { AlertTriangle, Camera, CheckCircle, XCircle } from "lucide-react";

function poinBadge(poin: number): string {
  if (poin >= 10) return "bg-red-100 text-red-700";
  if (poin >= 5) return "bg-orange-100 text-orange-700";
  return "bg-yellow-100 text-yellow-700";
}

export default async function TakzirPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("pelanggaran")
    .select("*, profiles!pelanggaran_mahasiswa_id_fkey(nama, nim)")
    .order("created_at", { ascending: false });

  const pelanggaran =
    (data as
      | (Pelanggaran & { profiles: { nama: string; nim: string } | null })[]
      | null) ?? [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Sistem Takzir (Pelanggaran)
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {pelanggaran.length} catatan pelanggaran
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
      </div>

      {/* Table */}
      {pelanggaran.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <AlertTriangle className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Belum ada catatan pelanggaran.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Mahasiswa</th>
                  <th className="px-5 py-3 font-medium">Pelanggaran</th>
                  <th className="px-5 py-3 font-medium">Poin</th>
                  <th className="px-5 py-3 font-medium">Sanksi</th>
                  <th className="px-5 py-3 font-medium">Status Sanksi</th>
                  <th className="px-5 py-3 font-medium">Tanggal</th>
                  <th className="px-5 py-3 font-medium">Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pelanggaran.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-5 py-3">
                      <p className="font-medium text-gray-900">
                        {item.profiles?.nama ?? "—"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {item.profiles?.nim ?? "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-gray-700">
                      {item.nama_pelanggaran}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${poinBadge(item.poin)}`}
                      >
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
                    <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {item.bukti_foto_url ? (
                        <a
                          href={item.bukti_foto_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          Lihat
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
