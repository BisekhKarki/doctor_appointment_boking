import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Calendar, Clock, CheckCircle, XCircle, Plus, ChevronRight, User } from "lucide-react";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";

export default async function PatientDashboard() {
  const session = await auth();
  const patient = await prisma.patient.findUnique({
    where: { userId: session!.user.id },
    include: {
      appointments: {
        include: {
          doctor: { include: { user: { select: { name: true } } } },
        },
        orderBy: { date: "desc" },
        take: 5,
      },
    },
  });

  const counts = await prisma.appointment.groupBy({
    by: ["status"],
    where: { patientId: patient?.id },
    _count: true,
  });

  const statusCounts: Record<string, number> = {};
  counts.forEach((c) => (statusCounts[c.status] = c._count));

  const upcoming = patient?.appointments.filter(
    (a) => ["PENDING", "CONFIRMED"].includes(a.status) && new Date(a.date) >= new Date()
  ) || [];

  const stats = [
    { label: "Total Appointments", value: Object.values(statusCounts).reduce((a, b) => a + b, 0), icon: Calendar, color: "bg-blue-100 text-blue-600" },
    { label: "Upcoming", value: statusCounts["CONFIRMED"] || 0, icon: Clock, color: "bg-amber-100 text-amber-600" },
    { label: "Completed", value: statusCounts["COMPLETED"] || 0, icon: CheckCircle, color: "bg-green-100 text-green-600" },
    { label: "Cancelled", value: statusCounts["CANCELLED"] || 0, icon: XCircle, color: "bg-red-100 text-red-600" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">
            Welcome back, {session?.user.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's an overview of your health appointments</p>
        </div>
        <Link href="/booking" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <Plus size={18} />
          Book Appointment
        </Link>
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

      {/* Upcoming appointments */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Recent Appointments</h2>
          <Link href="/patient/appointments" className="text-sm text-primary-600 font-semibold hover:text-primary-700 flex items-center gap-1">
            View All <ChevronRight size={14} />
          </Link>
        </div>
        {patient?.appointments.length === 0 ? (
          <div className="text-center py-16">
            <Calendar size={40} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-500 font-medium">No appointments yet</p>
            <Link href="/booking" className="text-primary-600 text-sm font-semibold mt-2 inline-block">
              Book your first appointment →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {patient?.appointments.map((apt) => (
              <div key={apt.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {apt.doctor.user.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{apt.doctor.user.name}</p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {formatDate(apt.date)} at {formatTime(apt.startTime)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/doctors" className="bg-linear-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg">
          <User size={24} className="mb-3 opacity-80" />
          <h3 className="font-bold text-lg">Find Doctors</h3>
          <p className="text-blue-100 text-sm mt-1">Browse our specialist directory</p>
          <div className="flex items-center gap-1 mt-4 text-sm font-semibold">
            Browse Now <ChevronRight size={14} />
          </div>
        </Link>
        <Link href="/patient/profile" className="bg-linear-to-br from-teal-500 to-teal-600 rounded-2xl p-6 text-white hover:from-teal-600 hover:to-teal-700 transition-all shadow-md hover:shadow-lg">
          <User size={24} className="mb-3 opacity-80" />
          <h3 className="font-bold text-lg">Update Profile</h3>
          <p className="text-teal-100 text-sm mt-1">Keep your medical info current</p>
          <div className="flex items-center gap-1 mt-4 text-sm font-semibold">
            Edit Profile <ChevronRight size={14} />
          </div>
        </Link>
      </div>
    </div>
  );
}
