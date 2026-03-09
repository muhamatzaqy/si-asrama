"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile, UserRole } from "@/types/database";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Shield,
  CreditCard,
  FileText,
  Activity,
  AlertTriangle,
  BookOpen,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navByRole: Record<UserRole, NavItem[]> = {
  pengelola: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/users", icon: Users },
    { label: "Jadwal", href: "/dashboard/jadwal", icon: Calendar },
    { label: "Perizinan", href: "/dashboard/perizinan", icon: Shield },
    { label: "Keuangan", href: "/dashboard/keuangan", icon: CreditCard },
    { label: "Laporan", href: "/dashboard/laporan", icon: FileText },
  ],
  pengurus: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Kegiatan", href: "/dashboard/kegiatan", icon: Calendar },
    { label: "Takzir", href: "/dashboard/takzir", icon: AlertTriangle },
    { label: "Sanksi", href: "/dashboard/sanksi", icon: Shield },
  ],
  mahasiswa: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Absensi", href: "/dashboard/absensi", icon: Activity },
    { label: "Izin", href: "/dashboard/izin", icon: FileText },
    { label: "Keuangan", href: "/dashboard/keuangan", icon: CreditCard },
    { label: "Log", href: "/dashboard/log", icon: BookOpen },
  ],
};

const roleBadgeColors: Record<UserRole, string> = {
  pengelola: "bg-purple-100 text-purple-700",
  pengurus: "bg-blue-100 text-blue-700",
  mahasiswa: "bg-green-100 text-green-700",
};

export function Sidebar({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = navByRole[profile.role] ?? [];

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2 border-b border-indigo-500/20 px-5">
        <span className="text-lg font-bold tracking-tight text-white">
          SI-ASRAMA
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-white/15 text-white"
                  : "text-indigo-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User info & logout */}
      <div className="border-t border-indigo-500/20 p-4">
        <div className="mb-3">
          <p className="truncate text-sm font-semibold text-white">
            {profile.nama}
          </p>
          <p className="truncate text-xs text-indigo-200">{profile.nim}</p>
          <span
            className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${roleBadgeColors[profile.role]}`}
          >
            {profile.role}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-indigo-100 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-indigo-700 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 h-full w-64 bg-indigo-700">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1 text-indigo-200 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="flex h-14 items-center border-b border-gray-200 bg-white px-4 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="ml-3 text-sm font-bold text-indigo-700">
            SI-ASRAMA
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
