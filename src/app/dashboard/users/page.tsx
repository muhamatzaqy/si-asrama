import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import { Users } from "lucide-react";

const unitBadge: Record<string, string> = {
  mahadaly: "bg-green-100 text-green-700",
  lkim: "bg-blue-100 text-blue-700",
};

const roleBadge: Record<string, string> = {
  pengelola: "bg-purple-100 text-purple-700",
  pengurus: "bg-blue-100 text-blue-700",
  mahasiswa: "bg-green-100 text-green-700",
};

export default async function UsersPage() {
  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("nama", { ascending: true });

  const users = (profiles as Profile[] | null) ?? [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen User</h1>
          <p className="mt-1 text-sm text-gray-500">
            {users.length} pengguna terdaftar
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Users className="h-5 w-5" />
        </div>
      </div>

      {/* Table */}
      {users.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Users className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Belum ada data pengguna.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Nama</th>
                  <th className="px-5 py-3 font-medium">NIM</th>
                  <th className="px-5 py-3 font-medium">Unit</th>
                  <th className="px-5 py-3 font-medium">Angkatan</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-gray-50">
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-gray-900">
                      {user.nama}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                      {user.nim}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium uppercase ${unitBadge[user.unit] ?? "bg-gray-100 text-gray-700"}`}
                      >
                        {user.unit}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                      {user.angkatan}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${roleBadge[user.role] ?? "bg-gray-100 text-gray-700"}`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${user.is_active ? "bg-green-500" : "bg-red-500"}`}
                        />
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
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
