import { prisma } from "@/lib/prisma";
import { Users, Mail, Phone } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminPatientsPage() {
  const patients = await prisma.patient.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true, createdAt: true } },
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">Patients</h1>
        <p className="text-gray-500 mt-1">{patients.length} registered patients</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {["Patient", "Contact", "Gender", "Blood Group", "Appointments", "Joined"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {patients.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-linear-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white text-xs font-bold">
                      {p.user.name?.charAt(0) || "P"}
                    </div>
                    <p className="font-semibold text-gray-900 text-sm">{p.user.name}</p>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Mail size={11} />{p.user.email}
                  </div>
                  {p.user.phone && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                      <Phone size={11} />{p.user.phone}
                    </div>
                  )}
                </td>
                <td className="px-4 py-4 text-sm text-gray-600">{p.gender || "—"}</td>
                <td className="px-4 py-4">
                  {p.bloodGroup ? (
                    <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded text-xs font-semibold">{p.bloodGroup}</span>
                  ) : "—"}
                </td>
                <td className="px-4 py-4 text-sm text-gray-700">{p._count.appointments}</td>
                <td className="px-4 py-4 text-xs text-gray-400">{formatDate(p.user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {patients.length === 0 && (
          <div className="text-center py-16">
            <Users size={36} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400">No patients yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
