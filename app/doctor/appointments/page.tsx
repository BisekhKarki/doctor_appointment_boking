"use client";

import { useEffect, useState } from "react";
import { Loader2, ChevronDown, CheckCircle, XCircle, Clock, Phone, Mail, FileText } from "lucide-react";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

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
  patient: {
    user: { name: string; email: string; phone?: string };
    gender?: string;
    bloodGroup?: string;
    medicalHistory?: string;
  };
}

const STATUS_FILTERS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [doctorNotes, setDoctorNotes] = useState<Record<string, string>>({});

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

  useEffect(() => { fetchAppointments(); }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, doctorNotes: doctorNotes[id] }),
      });
      if (res.ok) {
        toast("success", `Appointment marked as ${status.toLowerCase()}`);
        fetchAppointments();
      } else {
        toast("error", "Update failed");
      }
    } catch {
      toast("error", "Something went wrong");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === "ALL" ? appointments : appointments.filter((a) => a.status === filter);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 size={32} className="animate-spin text-teal-500" />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">Appointments</h1>
        <p className="text-gray-500 mt-1">{appointments.length} total appointments</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === s ? "bg-teal-600 text-white shadow-sm" : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300"
            }`}
          >
            {s}
            {s !== "ALL" && <span className="ml-1.5 text-xs opacity-70">({appointments.filter((a) => a.status === s).length})</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl py-20 text-center border border-gray-100 shadow-sm">
          <Clock size={40} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-500">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((apt) => (
            <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div
                className="flex items-center gap-4 p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpanded(expanded === apt.id ? null : apt.id)}
              >
                <div className="text-center bg-teal-50 rounded-xl px-3 py-2 shrink-0">
                  <p className="text-xs text-teal-600 font-semibold uppercase">
                    {new Date(apt.date).toLocaleString("default", { month: "short" })}
                  </p>
                  <p className="text-xl font-bold text-teal-700">{new Date(apt.date).getDate()}</p>
                </div>

                <div className="w-10 h-10 rounded-full bg-linear-to-br from-primary-400 to-teal-400 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {apt.patient.user.name.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-900">{apt.patient.user.name}</p>
                    <span className={`badge text-xs ${getStatusColor(apt.status)}`}>{apt.status}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap text-xs text-gray-400">
                    <span>{formatTime(apt.startTime)} – {formatTime(apt.endTime)}</span>
                    <span className="capitalize">{apt.type}</span>
                    {apt.reason && <span>· {apt.reason}</span>}
                  </div>
                </div>

                <ChevronDown size={16} className={`text-gray-400 transition-transform shrink-0 ${expanded === apt.id ? "rotate-180" : ""}`} />
              </div>

              {/* Expanded */}
              {expanded === apt.id && (
                <div className="px-5 pb-5 border-t border-gray-50 pt-5 space-y-5 animate-slide-down">
                  {/* Patient info */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail size={14} className="text-gray-400" />
                      <a href={`mailto:${apt.patient.user.email}`} className="text-primary-600 hover:underline">{apt.patient.user.email}</a>
                    </div>
                    {apt.patient.user.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone size={14} className="text-gray-400" />
                        <a href={`tel:${apt.patient.user.phone}`} className="text-gray-700">{apt.patient.user.phone}</a>
                      </div>
                    )}
                    <div className="flex gap-3 text-sm text-gray-500">
                      {apt.patient.gender && <span>{apt.patient.gender}</span>}
                      {apt.patient.bloodGroup && <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded font-semibold">{apt.patient.bloodGroup}</span>}
                    </div>
                  </div>

                  {apt.patient.medicalHistory && (
                    <div className="bg-amber-50 rounded-xl p-4">
                      <p className="text-xs font-semibold text-amber-700 mb-1">Medical History</p>
                      <p className="text-sm text-gray-700">{apt.patient.medicalHistory}</p>
                    </div>
                  )}

                  {apt.notes && (
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Patient Notes</p>
                      <p className="text-sm text-gray-700">{apt.notes}</p>
                    </div>
                  )}

                  {/* Doctor notes input */}
                  {["CONFIRMED", "PENDING"].includes(apt.status) && (
                    <div>
                      <label className="label flex items-center gap-1.5">
                        <FileText size={14} /> Doctor's Notes / Prescription
                      </label>
                      <textarea
                        value={doctorNotes[apt.id] || apt.doctorNotes || ""}
                        onChange={(e) => setDoctorNotes({ ...doctorNotes, [apt.id]: e.target.value })}
                        className="input min-h-24 resize-none"
                        placeholder="Enter diagnosis, prescription, follow-up instructions..."
                      />
                    </div>
                  )}

                  {/* Action buttons */}
                  {["PENDING", "CONFIRMED"].includes(apt.status) && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateStatus(apt.id, "COMPLETED")}
                        disabled={updating === apt.id}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
                      >
                        {updating === apt.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                        Mark Completed
                      </button>
                      <button
                        onClick={() => updateStatus(apt.id, "NO_SHOW")}
                        disabled={updating === apt.id}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors"
                      >
                        <Clock size={14} /> Mark No-Show
                      </button>
                      <button
                        onClick={() => updateStatus(apt.id, "CANCELLED")}
                        disabled={updating === apt.id}
                        className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-200 transition-colors"
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
