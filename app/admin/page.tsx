import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Users, Calendar, UserCheck, TrendingUp, ChevronRight, AlertCircle } from "lucide-react";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";

export default async function AdminDashboard() {
  const [
    totalUsers, totalDoctors, totalPatients, totalAppointments,
    pendingDoctors, recentAppointments, appointmentsByStatus,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.doctor.count(),
    prisma.patient.count(),
    prisma.appointment.count(),
    prisma.doctor.count({ where: { isActive: false } }),
    prisma.appointment.findMany({
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        patient: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.appointment.groupBy({ by: ["status"], _count: true }),
  ]);

  const statusMap: Record<string, number> = {};
  appointmentsByStatus.forEach((s) => (statusMap[s.status] = s._count));

  const stats = [
    { label: "Total Users", value: totalUsers, icon: Users, color: "from-blue-500 to-blue-600", href: "/admin/patients" },
    { label: "Active Doctors", value: totalDoctors, icon: UserCheck, color: "from-teal-500 to-teal-600", href: "/admin/doctors" },
    { label: "Patients", value: totalPatients, icon: Users, color: "from-violet-500 to-violet-600", href: "/admin/patients" },
    { label: "Appointments", value: totalAppointments, icon: Calendar, color: "from-amber-500 to-amber-600", href: "/admin/appointments" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of the MediBook platform</p>
      </div>

      {/* Alert for pending doctors */}
      {pendingDoctors > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-amber-600 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-800">{pendingDoctors} doctor(s) pending activation</p>
            <p className="text-amber-600 text-sm">Review and activate new doctor accounts</p>
          </div>
          <Link href="/admin/doctors" className="text-amber-700 font-semibold text-sm hover:text-amber-800 flex items-center gap-1">
            Review <ChevronRight size={14} />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all group">
            <div className={`w-10 h-10 rounded-xl bg-linear-to-br ${color} flex items-center justify-center mb-3 shadow-md group-hover:shadow-lg transition-shadow`}>
              <Icon size={20} className="text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-gray-500 text-sm mt-0.5">{label}</p>
          </Link>
        ))}
      </div>

      {/* Appointment status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-5 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary-500" /> Appointments by Status
          </h2>
          <div className="space-y-3">
            {["CONFIRMED", "COMPLETED", "PENDING", "CANCELLED", "NO_SHOW"].map((status) => {
              const count = statusMap[status] || 0;
              const pct = totalAppointments > 0 ? Math.round((count / totalAppointments) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{status}</span>
                    <span className="text-gray-400">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        status === "COMPLETED" ? "bg-green-500" :
                        status === "CONFIRMED" ? "bg-blue-500" :
                        status === "PENDING" ? "bg-amber-500" :
                        status === "CANCELLED" ? "bg-red-500" : "bg-gray-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent appointments */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Recent Appointments</h2>
            <Link href="/admin/appointments" className="text-sm text-primary-600 font-semibold flex items-center gap-1">
              All <ChevronRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentAppointments.slice(0, 5).map((apt) => (
              <div key={apt.id} className="px-6 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{apt.patient.user.name}</p>
                  <p className="text-xs text-gray-400">→ {apt.doctor.user.name} · {formatDate(apt.date)}</p>
                </div>
                <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
