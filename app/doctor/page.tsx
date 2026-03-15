import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Calendar, Users, CheckCircle, Clock, ChevronRight, TrendingUp } from "lucide-react";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";

export default async function DoctorDashboard() {
  const session = await auth();
  const doctor = await prisma.doctor.findUnique({
    where: { userId: session!.user.id },
    include: {
      appointments: {
        include: {
          patient: { include: { user: { select: { name: true, email: true, phone: true } } } },
        },
        orderBy: { date: "desc" },
        take: 8,
      },
    },
  });

  if (!doctor) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Doctor profile not found. Please contact admin.</p>
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayAppts = doctor.appointments.filter((a) => {
    const d = new Date(a.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === today.getTime();
  });

  const counts = await prisma.appointment.groupBy({
    by: ["status"],
    where: { doctorId: doctor.id },
    _count: true,
  });
  const statusCounts: Record<string, number> = {};
  counts.forEach((c) => (statusCounts[c.status] = c._count));

  const stats = [
    { label: "Today's Appointments", value: todayAppts.length, icon: Calendar, color: "bg-blue-100 text-blue-600" },
    { label: "Total Patients", value: await prisma.appointment.findMany({ where: { doctorId: doctor.id }, distinct: ["patientId"] }).then((a) => a.length), icon: Users, color: "bg-purple-100 text-purple-600" },
    { label: "Completed", value: statusCounts["COMPLETED"] || 0, icon: CheckCircle, color: "bg-green-100 text-green-600" },
    { label: "Pending", value: (statusCounts["PENDING"] || 0) + (statusCounts["CONFIRMED"] || 0), icon: Clock, color: "bg-amber-100 text-amber-600" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">
          Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"}, {session?.user.name?.split(" ").slice(0, 2).join(" ")}! 👨‍⚕️
        </h1>
        <p className="text-gray-500 mt-1">You have {todayAppts.length} appointment{todayAppts.length !== 1 ? "s" : ""} today</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-gray-500 text-sm mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Today's schedule */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Today's Schedule</h2>
          <Link href="/doctor/appointments" className="text-sm text-teal-600 font-semibold flex items-center gap-1">
            All Appointments <ChevronRight size={14} />
          </Link>
        </div>
        {todayAppts.length === 0 ? (
          <div className="text-center py-12">
            <Calendar size={36} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400">No appointments scheduled for today</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {todayAppts.map((apt) => (
              <div key={apt.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                <div className="text-center bg-teal-50 rounded-xl px-3 py-2 shrink-0 min-w-[60px]">
                  <p className="text-xs font-bold text-teal-600">{formatTime(apt.startTime)}</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-linear-to-br from-primary-400 to-teal-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {apt.patient.user.name?.charAt(0) || "P"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{apt.patient.user.name}</p>
                  <p className="text-gray-400 text-xs">{apt.reason || apt.type}</p>
                </div>
                <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent appointments */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Recent Appointments</h2>
          <TrendingUp size={16} className="text-gray-400" />
        </div>
        <div className="divide-y divide-gray-50">
          {doctor.appointments.slice(0, 6).map((apt) => (
            <div key={apt.id} className="px-6 py-4 flex items-center gap-4">
              <div className="text-center bg-gray-50 rounded-xl px-2 py-1.5 shrink-0 min-w-[48px]">
                <p className="text-xs text-gray-500">{new Date(apt.date).toLocaleString("default", { month: "short" })}</p>
                <p className="text-sm font-bold text-gray-900">{new Date(apt.date).getDate()}</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">{apt.patient.user.name}</p>
                <p className="text-gray-400 text-xs">{formatTime(apt.startTime)} · {apt.type}</p>
              </div>
              <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
