import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import type { PembayaranSpp, Profile } from "@/types/database";
import { CreditCard, ExternalLink } from "lucide-react";
import { redirect } from "next/navigation";
import { KeuanganUploadButton } from "./upload-button";

const statusBadge: Record<string, string> = {
  belum_bayar: "bg-red-100 text-red-700",
  menunggu_verifikasi: "bg-yellow-100 text-yellow-700",
  lunas: "bg-green-100 text-green-700",
};

const statusLabel: Record<string, string> = {
  belum_bayar: "Belum Bayar",
  menunggu_verifikasi: "Menunggu Verifikasi",
  lunas: "Lunas",
};

export default async function KeuanganPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");
  const userProfile = profile as Profile;
  const isMahasiswa = userProfile.role === "mahasiswa";

  let query = supabase
    .from("pembayaran_spp")
    .select("*, profiles!pembayaran_spp_mahasiswa_id_fkey(nama, nim)")
    .order("created_at", { ascending: false });

  if (isMahasiswa) {
    query = query.eq("mahasiswa_id", user.id);
  }

  const { data } = await query;

  const payments =
    (data as
      | (PembayaranSpp & { profiles: { nama: string; nim: string } | null })[]
      | null) ?? [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isMahasiswa ? "Status Keuangan SPP" : "Manajemen Keuangan SPP"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {payments.length} data pembayaran
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-50 text-red-600">
          <CreditCard className="h-5 w-5" />
        </div>
      </div>

      {/* Table */}
      {payments.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <CreditCard className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Belum ada data pembayaran SPP.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  {!isMahasiswa && (
                    <th className="px-5 py-3 font-medium">Mahasiswa</th>
                  )}
                  <th className="px-5 py-3 font-medium">Semester</th>
                  <th className="px-5 py-3 font-medium">Nominal</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition hover:bg-gray-50"
                  >
                    {!isMahasiswa && (
                      <td className="whitespace-nowrap px-5 py-3">
                        <p className="font-medium text-gray-900">
                          {payment.profiles?.nama ?? "—"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {payment.profiles?.nim ?? "—"}
                        </p>
                      </td>
                    )}
                    <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                      {payment.semester}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-gray-900">
                      {formatCurrency(payment.nominal)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge[payment.status] ?? "bg-gray-100 text-gray-700"}`}
                      >
                        {statusLabel[payment.status] ?? payment.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {payment.bukti_transfer_url ? (
                        <a
                          href={payment.bukti_transfer_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Lihat
                        </a>
                      ) : isMahasiswa && payment.status === "belum_bayar" ? (
                        <KeuanganUploadButton paymentId={payment.id} />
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
