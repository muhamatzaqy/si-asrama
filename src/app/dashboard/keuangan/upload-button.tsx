"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Upload, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function KeuanganUploadButton({ paymentId }: { paymentId: string }) {
  const supabase = createClient();
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const fileName = `spp/${user.id}/${paymentId}_${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("bukti")
        .upload(fileName, file);

      if (uploadError) {
        setError(`Gagal mengunggah file: ${uploadError.message}`);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("bukti").getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from("pembayaran_spp")
        .update({
          bukti_transfer_url: publicUrl,
          status: "menunggu_verifikasi",
        })
        .eq("id", paymentId);

      if (updateError) {
        setError(`Gagal memperbarui data: ${updateError.message}`);
        return;
      }

      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="inline-flex flex-col">
      <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500">
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Upload className="h-3.5 w-3.5" />
        )}
        {uploading ? "Mengunggah..." : "Upload Bukti"}
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          disabled={uploading}
          className="hidden"
        />
      </label>
      {error && (
        <span role="alert" className="mt-1 text-xs text-red-600">{error}</span>
      )}
    </div>
  );
}
