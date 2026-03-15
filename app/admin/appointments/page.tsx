import { prisma } from "@/lib/prisma";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";
import Link from "next/link";
import { Calendar } from "lucide-react";

export default async function AdminAppointmentsPage() {
  const appointments = await prisma.appointment.findMany({
    include: {
      doctor: { include: { user: { select: { name: true } } } },
      patient: { include: { user: { select: { name: true, email: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const counts = await prisma.appointment.groupBy({ by: ["status"], _count: true });
  const statusMap: Record<string, number> = {};
  counts.forEach((c) => (statusMap[c.status] = c._count));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">All Appointments</h1>
        <p className="text-gray-500 mt-1">{appointments.length} total appointments</p>
      </div>

      {/* Status chips */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(statusMap).map(([status, count]) => (
          <div key={status} className={`badge ${getStatusColor(status)} flex items-center gap-1.5`}>
            <span>{status}</span>
            <span className="font-bold">{count}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Patient", "Doctor", "Date & Time", "Type", "Status", "Reason"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-900 text-sm">{apt.patient.user.name}</p>
                    <p className="text-gray-400 text-xs">{apt.patient.user.email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{apt.doctor.user.name}</td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-700">{formatDate(apt.date)}</p>
                    <p className="text-xs text-gray-400">{formatTime(apt.startTime)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">{apt.type}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-[150px] truncate">{apt.reason || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {appointments.length === 0 && (
          <div className="text-center py-16">
            <Calendar size={36} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400">No appointments yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
