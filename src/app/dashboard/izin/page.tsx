"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { Perizinan } from "@/types/database";
import {
  FileText,
  Send,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  Upload,
} from "lucide-react";

const jenisOptions = ["Sakit", "Keluarga", "Akademik", "Lainnya"];

const statusConfig: Record<
  string,
  { class: string; label: string; icon: typeof CheckCircle }
> = {
  pending: { class: "bg-yellow-100 text-yellow-700", label: "Menunggu", icon: Clock },
  approved: {
    class: "bg-green-100 text-green-700",
    label: "Disetujui",
    icon: CheckCircle,
  },
  rejected: {
    class: "bg-red-100 text-red-700",
    label: "Ditolak",
    icon: XCircle,
  },
};

export default function IzinPage() {
  const supabase = createClient();

  const [userId, setUserId] = useState<string | null>(null);
  const [perizinan, setPerizinan] = useState<Perizinan[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [jenisIzin, setJenisIzin] = useState("Sakit");
  const [alasan, setAlasan] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [buktiFile, setBuktiFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data } = await supabase
        .from("perizinan")
        .select("*")
        .eq("mahasiswa_id", user.id)
        .order("created_at", { ascending: false });

      setPerizinan((data as Perizinan[] | null) ?? []);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      let buktiFotoUrl: string | null = null;

      if (buktiFile) {
        const fileName = `perizinan/${userId}/${Date.now()}_${buktiFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("bukti")
          .upload(fileName, buktiFile);

        if (!uploadError) {
          const {
            data: { publicUrl },
          } = supabase.storage.from("bukti").getPublicUrl(fileName);
          buktiFotoUrl = publicUrl;
        }
      }

      const { error: insertError } = await supabase.from("perizinan").insert({
        mahasiswa_id: userId,
        jenis_izin: jenisIzin,
        alasan,
        tanggal_mulai: tanggalMulai,
        tanggal_selesai: tanggalSelesai,
        bukti_foto_url: buktiFotoUrl,
        status: "pending",
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setSuccess("Permohonan izin berhasil dikirim!");
      setAlasan("");
      setTanggalMulai("");
      setTanggalSelesai("");
      setBuktiFile(null);
      fetchData();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">E-Perizinan</h1>
          <p className="mt-1 text-sm text-gray-500">
            Ajukan dan pantau permohonan izin Anda
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
          <FileText className="h-5 w-5" />
        </div>
      </div>

      {/* Feedback messages */}
      {error && (
        <div role="alert" aria-live="assertive" className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <XCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div role="alert" aria-live="polite" className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle className="h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      {/* Form */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">
          Ajukan Izin Baru
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Jenis izin */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Jenis Izin
            </label>
            <select
              value={jenisIzin}
              onChange={(e) => setJenisIzin(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            >
              {jenisOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Alasan */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Alasan
            </label>
            <textarea
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              required
              rows={3}
              placeholder="Jelaskan alasan izin Anda..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>

          {/* Date range */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={tanggalMulai}
                onChange={(e) => setTanggalMulai(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Tanggal Selesai
              </label>
              <input
                type="date"
                value={tanggalSelesai}
                onChange={(e) => setTanggalSelesai(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
            </div>
          </div>

          {/* File upload */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Bukti Foto (opsional)
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500 transition hover:border-indigo-400 hover:text-indigo-600">
              <Upload className="h-4 w-4" />
              {buktiFile ? buktiFile.name : "Pilih file gambar..."}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setBuktiFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {submitting ? "Mengirim..." : "Kirim Permohonan"}
          </button>
        </form>
      </div>

      {/* Permission list */}
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Riwayat Perizinan
      </h2>
      {perizinan.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <FileText className="mx-auto h-8 w-8 text-gray-300" />
          <p className="mt-2 text-sm text-gray-500">
            Belum ada riwayat perizinan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {perizinan.map((item) => {
            const status = statusConfig[item.status] ?? {
              class: "bg-gray-100 text-gray-700",
              label: item.status,
              icon: Clock,
            };
            const StatusIcon = status.icon;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                        {item.jenis_izin}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.class}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-700">{item.alasan}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(item.tanggal_mulai)} –{" "}
                      {formatDate(item.tanggal_selesai)}
                    </p>
                  </div>
                </div>
                {item.catatan && (
                  <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                    <span className="font-medium">Catatan:</span>{" "}
                    {item.catatan}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
