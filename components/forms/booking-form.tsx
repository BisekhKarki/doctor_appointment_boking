"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, User, FileText, Video, MapPin, Loader2, CheckCircle } from "lucide-react";
import { generateTimeSlots, formatTime, DAYS_OF_WEEK } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

interface Doctor {
  id: string;
  specialty: string;
  consultationFee: number;
  clinicName?: string | null;
  clinicAddress?: string | null;
  schedules: { dayOfWeek: number; startTime: string; endTime: string; slotDuration: number }[];
  user: { name: string | null };
}

interface BookingFormProps {
  doctors: Doctor[];
  patientId: string;
  preselectedDoctorId?: string;
}

export default function BookingForm({ doctors, patientId, preselectedDoctorId }: BookingFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(
    preselectedDoctorId ? doctors.find((d) => d.id === preselectedDoctorId) || null : null
  );
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [appointmentType, setAppointmentType] = useState("In-Person");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);

  // Calculate min date (today)
  const today = new Date().toISOString().split("T")[0];

  // Get available schedule for selected date
  useEffect(() => {
    if (!selectedDate || !selectedDoctor) {
      setAvailableSlots([]);
      return;
    }
    const dayOfWeek = new Date(selectedDate).getDay();
    // Fix timezone: new Date("2024-01-01") is UTC midnight, getDay() may differ
    const localDate = new Date(selectedDate + "T12:00:00");
    const dow = localDate.getDay();

    const schedule = selectedDoctor.schedules.find((s) => s.dayOfWeek === dow);
    if (!schedule) {
      setAvailableSlots([]);
      return;
    }
    const slots = generateTimeSlots(schedule.startTime, schedule.endTime, schedule.slotDuration);
    setAvailableSlots(slots);
    setSelectedSlot("");

    // Fetch booked slots
    fetch(`/api/appointments/slots?doctorId=${selectedDoctor.id}&date=${selectedDate}`)
      .then((r) => r.json())
      .then((data) => setBookedSlots(data.bookedSlots || []));
  }, [selectedDate, selectedDoctor]);

  const handleSubmit = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      toast("error", "Missing fields", "Please select doctor, date and time slot");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
          patientId,
          date: selectedDate,
          startTime: selectedSlot,
          type: appointmentType,
          reason,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast("error", "Booking failed", data.error || "Please try again");
      } else {
        setSubmitted(true);
      }
    } catch {
      toast("error", "Something went wrong", "Please try again");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-20 animate-scale-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2 font-display">Appointment Booked!</h2>
        <p className="text-gray-500 mb-2">Your appointment has been confirmed.</p>
        <p className="text-gray-400 text-sm mb-8">A confirmation email has been sent to you.</p>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 max-w-sm mx-auto mb-8">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Doctor</span>
              <span className="font-semibold text-gray-900">{selectedDoctor?.user.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Date</span>
              <span className="font-semibold text-gray-900">{selectedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Time</span>
              <span className="font-semibold text-gray-900">{formatTime(selectedSlot)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Type</span>
              <span className="font-semibold text-gray-900">{appointmentType}</span>
            </div>
          </div>
        </div>
        <button onClick={() => router.push("/patient/appointments")} className="btn-primary">
          View My Appointments
        </button>
      </div>
    );
  }

  const steps = [
    { num: 1, label: "Select Doctor" },
    { num: 2, label: "Choose Date & Time" },
    { num: 3, label: "Details" },
    { num: 4, label: "Confirm" },
  ];

  return (
    <div>
      {/* Step indicator */}
      <div className="flex items-center justify-center mb-10">
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                step === s.num
                  ? "bg-primary-600 text-white shadow-md"
                  : step > s.num
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold bg-white/20">
                {step > s.num ? "✓" : s.num}
              </span>
              <span className="hidden sm:block">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-8 h-0.5 mx-1 ${step > s.num ? "bg-green-300" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        {/* Step 1: Doctor */}
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <User size={20} className="text-primary-600" /> Select a Doctor
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {doctors.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDoctor(doc)}
                  className={`p-4 rounded-xl border-2 text-left transition-all hover:border-primary-300 ${
                    selectedDoctor?.id === doc.id
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-linear-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                      {doc.user.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{doc.user.name}</p>
                      <p className="text-primary-600 text-xs">{doc.specialty}</p>
                      <p className="text-gray-400 text-xs mt-0.5">
                        NPR {doc.consultationFee.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-8 flex justify-end">
              <button
                onClick={() => selectedDoctor && setStep(2)}
                disabled={!selectedDoctor}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next: Choose Date →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar size={20} className="text-primary-600" /> Choose Date & Time
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  min={today}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input"
                />
                {selectedDate && availableSlots.length === 0 && (
                  <p className="text-red-500 text-xs mt-2">
                    No schedule available on {DAYS_OF_WEEK[new Date(selectedDate + "T12:00:00").getDay()]}.
                    Please choose another date.
                  </p>
                )}
              </div>

              {availableSlots.length > 0 && (
                <div>
                  <label className="label">Available Time Slots</label>
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                    {availableSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          onClick={() => !isBooked && setSelectedSlot(slot)}
                          disabled={isBooked}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                            isBooked
                              ? "bg-gray-100 text-gray-300 cursor-not-allowed line-through"
                              : selectedSlot === slot
                              ? "bg-primary-600 text-white shadow-md"
                              : "bg-gray-50 text-gray-700 hover:bg-primary-50 hover:text-primary-700 border border-gray-200"
                          }`}
                        >
                          {formatTime(slot)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-between">
              <button onClick={() => setStep(1)} className="btn-secondary">
                ← Back
              </button>
              <button
                onClick={() => selectedDate && selectedSlot && setStep(3)}
                disabled={!selectedDate || !selectedSlot}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next: Details →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Details */}
        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FileText size={20} className="text-primary-600" /> Appointment Details
            </h2>

            <div className="space-y-5">
              <div>
                <label className="label">Appointment Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "In-Person", icon: MapPin, label: "In-Person", desc: "Visit the clinic" },
                    { value: "Video", icon: Video, label: "Video Call", desc: "Online consultation" },
                  ].map(({ value, icon: Icon, label, desc }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAppointmentType(value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        appointmentType === value
                          ? "border-primary-500 bg-primary-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <Icon size={18} className={appointmentType === value ? "text-primary-600" : "text-gray-400"} />
                      <p className="font-semibold text-sm mt-1 text-gray-900">{label}</p>
                      <p className="text-xs text-gray-400">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Reason for Visit</label>
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input"
                  placeholder="e.g., Chest pain, Regular checkup..."
                />
              </div>

              <div>
                <label className="label">Additional Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input min-h-24 resize-none"
                  placeholder="Any specific symptoms or information for the doctor..."
                />
              </div>
            </div>

            <div className="mt-8 flex justify-between">
              <button onClick={() => setStep(2)} className="btn-secondary">
                ← Back
              </button>
              <button onClick={() => setStep(4)} className="btn-primary">
                Next: Review →
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {step === 4 && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Review & Confirm</h2>

            <div className="bg-gray-50 rounded-xl p-5 space-y-4 mb-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white font-bold">
                  {selectedDoctor?.user.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{selectedDoctor?.user.name}</p>
                  <p className="text-primary-600 text-sm">{selectedDoctor?.specialty}</p>
                </div>
              </div>

              {[
                { label: "Date", value: selectedDate },
                { label: "Time", value: formatTime(selectedSlot) },
                { label: "Type", value: appointmentType },
                { label: "Clinic", value: selectedDoctor?.clinicName || "—" },
                { label: "Address", value: selectedDoctor?.clinicAddress || "—" },
                { label: "Consultation Fee", value: `NPR ${selectedDoctor?.consultationFee.toLocaleString()}` },
                ...(reason ? [{ label: "Reason", value: reason }] : []),
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-400">{label}</span>
                  <span className="font-semibold text-gray-900 text-right max-w-xs">{value}</span>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
              <p className="text-blue-700 text-sm">
                📧 You will receive a confirmation email with appointment details and reminders.
              </p>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(3)} className="btn-secondary">
                ← Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Booking...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Confirm Booking
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
