import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  Building2,
  Wallet,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Paperless",
    description:
      "Semua proses absensi, perizinan, dan keuangan dilakukan secara digital tanpa kertas.",
  },
  {
    icon: ShieldCheck,
    title: "Anti-Curang",
    description:
      "Foto selfie wajib & verifikasi lokasi GPS untuk memastikan kehadiran yang valid.",
  },
  {
    icon: Building2,
    title: "Multi-Unit",
    description:
      "Mendukung pengelolaan Ma'had Aly dan LKIM dalam satu platform terpadu.",
  },
  {
    icon: Wallet,
    title: "Hemat Biaya",
    description:
      "Mengurangi kebutuhan cetak formulir, rekap manual, dan administrasi konvensional.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Hero */}
      <section className="flex flex-col items-center px-4 pb-16 pt-24 text-center sm:pt-32">
        <span className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700">
          Sistem Informasi Asrama
        </span>

        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
          SI-ASRAMA
        </h1>

        <p className="mt-3 text-lg font-medium text-indigo-600 sm:text-xl">
          Sistem Manajemen Terpadu Ma&apos;had Aly &amp; LKIM
        </p>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg">
          Platform digital all-in-one untuk mengelola presensi, perizinan,
          pembayaran SPP, dan pelanggaran santri. Dirancang agar proses
          administrasi asrama menjadi lebih efisien, transparan, dan akuntabel.
        </p>

        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700"
          >
            Masuk
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
