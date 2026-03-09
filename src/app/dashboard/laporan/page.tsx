import { FileText, Activity, CreditCard, AlertTriangle } from "lucide-react";

interface ReportCard {
  title: string;
  description: string;
  icon: typeof FileText;
  color: string;
}

const reports: ReportCard[] = [
  {
    title: "Rekapitulasi Kehadiran",
    description:
      "Ekspor data kehadiran seluruh mahasiswa berdasarkan periode dan unit asrama.",
    icon: Activity,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Rekapitulasi Keuangan SPP",
    description:
      "Ekspor data pembayaran SPP beserta status verifikasi per semester.",
    icon: CreditCard,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Laporan Pelanggaran",
    description:
      "Ekspor catatan pelanggaran, poin, dan status sanksi mahasiswa.",
    icon: AlertTriangle,
    color: "bg-red-50 text-red-600",
  },
];

export default function LaporanPage() {
  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Export Laporan</h1>
          <p className="mt-1 text-sm text-gray-500">
            Unduh rekapitulasi data dalam format laporan.
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <FileText className="h-5 w-5" />
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <div
              key={report.title}
              className="flex flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-lg ${report.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <h3 className="text-base font-semibold text-gray-900">
                {report.title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm text-gray-500">
                {report.description}
              </p>

              <button
                type="button"
                disabled
                className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Export (Segera Hadir)
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
