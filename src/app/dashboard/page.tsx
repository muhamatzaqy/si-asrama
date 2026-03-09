import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/database";
import {
  Users,
  Calendar,
  Shield,
  CreditCard,
  Activity,
  AlertTriangle,
  FileText,
  type LucideIcon,
} from "lucide-react";

interface StatCard {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
}

const statsByRole: Record<UserRole, StatCard[]> = {
  pengelola: [
    {
      label: "Total Users",
      value: "—",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Jadwal Hari Ini",
      value: "—",
      icon: Calendar,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Izin Pending",
      value: "—",
      icon: Shield,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      label: "SPP Belum Lunas",
      value: "—",
      icon: CreditCard,
      color: "bg-red-50 text-red-600",
    },
  ],
  pengurus: [
    {
      label: "Kegiatan Aktif",
      value: "—",
      icon: Calendar,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pelanggaran Bulan Ini",
      value: "—",
      icon: AlertTriangle,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Sanksi Belum Selesai",
      value: "—",
      icon: Shield,
      color: "bg-red-50 text-red-600",
    },
  ],
  mahasiswa: [
    {
      label: "Kehadiran Bulan Ini",
      value: "—",
      icon: Activity,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Izin Aktif",
      value: "—",
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Status SPP",
      value: "—",
      icon: CreditCard,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      label: "Poin Pelanggaran",
      value: "—",
      icon: AlertTriangle,
      color: "bg-red-50 text-red-600",
    },
  ],
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  const typedProfile = profile as Profile;
  const cards = statsByRole[typedProfile.role] ?? [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Selamat Datang, {typedProfile.nama}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Berikut ringkasan informasi untuk akun Anda.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-lg ${card.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {card.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
