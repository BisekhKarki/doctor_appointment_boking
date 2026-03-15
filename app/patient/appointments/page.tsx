"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, Video, X, Loader2, ChevronDown } from "lucide-react";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import Link from "next/link";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  type: string;
  reason?: string;
  notes?: string;
  doctorNotes?: string;
  doctor: {
    specialty: string;
    clinicName?: string;
    clinicAddress?: string;
    user: { name: string; email: string };
  };
}

const STATUS_FILTERS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch {
      toast("error", "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const cancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    setCancelling(id);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (res.ok) {
        toast("success", "Appointment cancelled");
        fetchAppointments();
      } else {
        toast("error", "Failed to cancel");
      }
    } catch {
      toast("error", "Something went wrong");
    } finally {
      setCancelling(null);
    }
  };

  const filtered = filter === "ALL" ? appointments : appointments.filter((a) => a.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">My Appointments</h1>
          <p className="text-gray-500 mt-1">{appointments.length} total appointments</p>
        </div>
        <Link href="/booking" className="btn-primary self-start">+ Book New</Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === s
                ? "bg-primary-600 text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300"
            }`}
          >
            {s}
            {s !== "ALL" && (
              <span className="ml-2 text-xs opacity-70">
                ({appointments.filter((a) => a.status === s).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-20 text-center">
          <Calendar size={40} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-500 font-medium">No appointments found</p>
          <Link href="/booking" className="text-primary-600 text-sm font-semibold mt-2 inline-block">
            Book your first appointment →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((apt) => (
            <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div
                className="flex items-center gap-4 p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpanded(expanded === apt.id ? null : apt.id)}
              >
                {/* Date badge */}
                <div className="text-center bg-primary-50 rounded-xl px-3 py-2 shrink-0">
                  <p className="text-xs text-primary-600 font-semibold uppercase">
                    {new Date(apt.date).toLocaleString("default", { month: "short" })}
                  </p>
                  <p className="text-xl font-bold text-primary-700">
                    {new Date(apt.date).getDate()}
                  </p>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-900">{apt.doctor.user.name}</p>
                    <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
                  </div>
                  <p className="text-primary-600 text-sm">{apt.doctor.specialty}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Clock size={11} />{formatTime(apt.startTime)}</span>
                    {apt.type === "Video" ? (
                      <span className="flex items-center gap-1"><Video size={11} />Video Call</span>
                    ) : (
                      <span className="flex items-center gap-1"><MapPin size={11} />{apt.doctor.clinicName || "In-Person"}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {["PENDING", "CONFIRMED"].includes(apt.status) && new Date(apt.date) > new Date() && (
                    <button
                      onClick={(e) => { e.stopPropagation(); cancel(apt.id); }}
                      disabled={cancelling === apt.id}
                      className="p-2 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="Cancel appointment"
                    >
                      {cancelling === apt.id ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                    </button>
                  )}
                  <ChevronDown
                    size={16}
                    className={`text-gray-400 transition-transform ${expanded === apt.id ? "rotate-180" : ""}`}
                  />
                </div>
              </div>

              {/* Expanded details */}
              {expanded === apt.id && (
                <div className="px-5 pb-5 border-t border-gray-50 pt-4 animate-slide-down">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {apt.reason && (
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Reason for Visit</p>
                        <p className="text-gray-700">{apt.reason}</p>
                      </div>
                    )}
                    {apt.notes && (
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Your Notes</p>
                        <p className="text-gray-700">{apt.notes}</p>
                      </div>
                    )}
                    {apt.doctorNotes && (
                      <div className="sm:col-span-2 bg-blue-50 rounded-xl p-4">
                        <p className="text-xs text-blue-600 font-semibold mb-1">Doctor's Notes</p>
                        <p className="text-gray-700">{apt.doctorNotes}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Clinic Address</p>
                      <p className="text-gray-700">{apt.doctor.clinicAddress || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Booking ID</p>
                      <p className="text-gray-700 font-mono text-xs">#{apt.id.slice(-10).toUpperCase()}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
