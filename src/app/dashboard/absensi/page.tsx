"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { JadwalKegiatan, Presensi, Profile } from "@/types/database";
import {
  Activity,
  Camera,
  MapPin,
  Loader2,
  CheckCircle,
  XCircle,
  Video,
} from "lucide-react";

interface ScheduleWithStatus extends JadwalKegiatan {
  presensi?: Presensi | null;
}

export default function AbsensiPage() {
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [schedules, setSchedules] = useState<ScheduleWithStatus[]>([]);
  const [loading, setLoading] = useState(true);

  // Camera state
  const [activeScheduleId, setActiveScheduleId] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<Blob | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!profileData) return;
      setProfile(profileData as Profile);

      const today = new Date().toISOString().split("T")[0];

      const { data: jadwalData } = await supabase
        .from("jadwal_kegiatan")
        .select("*")
        .eq("tanggal", today)
        .or(
          `target_unit.eq.${(profileData as Profile).unit},target_unit.eq.semua`
        )
        .order("jam_mulai", { ascending: true });

      const jadwal = (jadwalData as JadwalKegiatan[] | null) ?? [];

      // Check existing attendance
      const { data: presensiData } = await supabase
        .from("presensi")
        .select("*")
        .eq("mahasiswa_id", user.id)
        .in(
          "jadwal_id",
          jadwal.map((j) => j.id)
        );

      const presensiMap = new Map<string, Presensi>();
      for (const p of (presensiData as Presensi[] | null) ?? []) {
        presensiMap.set(p.jadwal_id, p);
      }

      setSchedules(
        jadwal.map((j) => ({ ...j, presensi: presensiMap.get(j.id) ?? null }))
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Cleanup camera on unmount or schedule change
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stream]);

  async function startCamera(scheduleId: string) {
    setError(null);
    setSuccess(null);
    setCapturedPhoto(null);
    setPhotoPreview(null);
    setLocation(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      setStream(mediaStream);
      setActiveScheduleId(scheduleId);

      // Assign stream to video after a tick so the ref is mounted
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan";
      setError(
        `Tidak dapat mengakses kamera: ${message}`
      );
    }
  }

  function capturePhoto() {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          setCapturedPhoto(blob);
          setPhotoPreview(URL.createObjectURL(blob));
        }
      },
      "image/jpeg",
      0.8
    );

    // Get GPS
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (geoError) =>
          setError(
            `Tidak dapat mengakses lokasi: ${geoError.message}. Pastikan izin GPS telah diberikan.`
          )
      );
    }
  }

  function cancelCamera() {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    setStream(null);
    setActiveScheduleId(null);
    setCapturedPhoto(null);
    setPhotoPreview(null);
    setLocation(null);
  }

  async function submitAbsen() {
    if (!profile || !activeScheduleId) return;
    setSubmitting(true);
    setError(null);

    try {
      let fotoUrl: string | null = null;

      if (capturedPhoto) {
        const fileName = `presensi/${profile.id}/${activeScheduleId}_${Date.now()}.jpg`;
        const { error: uploadError } = await supabase.storage
          .from("bukti")
          .upload(fileName, capturedPhoto, { contentType: "image/jpeg" });

        if (!uploadError) {
          const {
            data: { publicUrl },
          } = supabase.storage.from("bukti").getPublicUrl(fileName);
          fotoUrl = publicUrl;
        }
      }

      const { error: insertError } = await supabase.from("presensi").insert({
        mahasiswa_id: profile.id,
        jadwal_id: activeScheduleId,
        status: "HADIR",
        waktu_absen: new Date().toISOString(),
        foto_url: fotoUrl,
        latitude: location?.lat ?? null,
        longitude: location?.lng ?? null,
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setSuccess("Absensi berhasil dicatat!");
      cancelCamera();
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
          <h1 className="text-2xl font-bold text-gray-900">Absensi Digital</h1>
          <p className="mt-1 text-sm text-gray-500">
            Jadwal hari ini untuk unit{" "}
            {profile?.unit === "mahadaly" ? "Ma'hadaly" : "LKIM"}
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-600">
          <Activity className="h-5 w-5" />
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

      {/* Schedule cards */}
      {schedules.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Activity className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Tidak ada jadwal untuk hari ini.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {schedules.map((schedule) => {
            const alreadyAbsent = !!schedule.presensi;
            const isActive = activeScheduleId === schedule.id;

            return (
              <div
                key={schedule.id}
                className={`rounded-xl border bg-white p-5 shadow-sm transition ${
                  isActive
                    ? "border-indigo-300 ring-2 ring-indigo-100"
                    : "border-gray-200 hover:shadow-md"
                }`}
              >
                <h3 className="font-semibold text-gray-900">
                  {schedule.nama_kegiatan}
                </h3>
                <div className="mt-2 space-y-1 text-sm text-gray-600">
                  <p>
                    {schedule.jam_mulai.slice(0, 5)} –{" "}
                    {schedule.jam_selesai.slice(0, 5)}
                  </p>
                  <p className="text-xs text-gray-400">
                    Batas absen: {schedule.batas_absen.slice(0, 5)}
                  </p>
                </div>

                {alreadyAbsent ? (
                  <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
                    <CheckCircle className="h-4 w-4" />
                    Sudah absen
                  </div>
                ) : isActive ? (
                  <div className="mt-4 space-y-3">
                    {/* Camera preview */}
                    {!capturedPhoto ? (
                      <div className="overflow-hidden rounded-lg bg-black">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          aria-label="Preview kamera untuk absensi"
                          className="w-full"
                        />
                      </div>
                    ) : (
                      photoPreview && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={photoPreview}
                          alt="Captured"
                          className="w-full rounded-lg"
                        />
                      )
                    )}
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Location status */}
                    {location && (
                      <div className="flex items-center gap-1 text-xs text-green-600">
                        <MapPin className="h-3 w-3" />
                        Lokasi terdeteksi
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      {!capturedPhoto ? (
                        <button
                          onClick={capturePhoto}
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
                        >
                          <Camera className="h-4 w-4" />
                          Ambil Foto
                        </button>
                      ) : (
                        <button
                          onClick={submitAbsen}
                          disabled={submitting}
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-green-500 disabled:opacity-50"
                        >
                          {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          {submitting ? "Mengirim..." : "Kirim Absen"}
                        </button>
                      )}
                      <button
                        onClick={cancelCamera}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => startCamera(schedule.id)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                  >
                    <Video className="h-4 w-4" />
                    Absen
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
