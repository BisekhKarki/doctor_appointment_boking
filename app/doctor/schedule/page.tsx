"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, Plus, Trash2, Clock } from "lucide-react";
import { toast } from "@/components/ui/toaster";
import { DAYS_OF_WEEK } from "@/lib/utils";

interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
}

export default function DoctorSchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/doctor/schedule");
      const data = await res.json();
      setSchedules(data.schedules || []);
    } catch {
      toast("error", "Failed to load schedule");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSchedules(); }, []);

  const addDay = () => {
    const usedDays = schedules.map((s) => s.dayOfWeek);
    const nextDay = [1, 2, 3, 4, 5, 0, 6].find((d) => !usedDays.includes(d)) ?? 1;
    setSchedules([...schedules, {
      id: `new-${Date.now()}`,
      dayOfWeek: nextDay,
      startTime: "09:00",
      endTime: "17:00",
      slotDuration: 30,
      isActive: true,
    }]);
  };

  const removeDay = (id: string) => setSchedules(schedules.filter((s) => s.id !== id));

  const update = (id: string, field: string, value: any) => {
    setSchedules(schedules.map((s) => s.id === id ? { ...s, [field]: value } : s));
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/doctor/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedules }),
      });
      if (res.ok) {
        toast("success", "Schedule saved successfully");
        fetchSchedules();
      } else {
        toast("error", "Failed to save schedule");
      }
    } catch {
      toast("error", "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 size={32} className="animate-spin text-teal-500" />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">My Schedule</h1>
          <p className="text-gray-500 mt-1">Set your weekly availability for appointments</p>
        </div>
        <button onClick={addDay} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Day
        </button>
      </div>

      {schedules.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-16 text-center">
          <Clock size={40} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-500">No schedule set yet</p>
          <button onClick={addDay} className="mt-4 btn-outline text-sm">Add Your First Day</button>
        </div>
      ) : (
        <div className="space-y-4">
          {schedules.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center">
                <div>
                  <label className="label text-xs">Day</label>
                  <select
                    value={s.dayOfWeek}
                    onChange={(e) => update(s.id, "dayOfWeek", parseInt(e.target.value))}
                    className="input text-sm py-2.5"
                  >
                    {DAYS_OF_WEEK.map((day, i) => (
                      <option key={i} value={i}>{day}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Start Time</label>
                  <input type="time" value={s.startTime} onChange={(e) => update(s.id, "startTime", e.target.value)} className="input text-sm py-2.5" />
                </div>
                <div>
                  <label className="label text-xs">End Time</label>
                  <input type="time" value={s.endTime} onChange={(e) => update(s.id, "endTime", e.target.value)} className="input text-sm py-2.5" />
                </div>
                <div>
                  <label className="label text-xs">Slot (mins)</label>
                  <select value={s.slotDuration} onChange={(e) => update(s.id, "slotDuration", parseInt(e.target.value))} className="input text-sm py-2.5">
                    <option value={15}>15 min</option>
                    <option value={20}>20 min</option>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="label text-xs">Active</label>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => update(s.id, "isActive", !s.isActive)}
                        className={`relative w-10 h-6 rounded-full transition-colors ${s.isActive ? "bg-teal-500" : "bg-gray-200"}`}
                      >
                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${s.isActive ? "translate-x-4" : ""}`} />
                      </button>
                      <span className="text-sm text-gray-600">{s.isActive ? "On" : "Off"}</span>
                    </div>
                  </div>
                  <button onClick={() => removeDay(s.id)} className="p-2.5 text-red-400 hover:bg-red-50 rounded-xl transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {s.isActive && (
                <div className="mt-3 text-xs text-gray-400">
                  Approx. {Math.floor(((parseInt(s.endTime.split(":")[0]) * 60 + parseInt(s.endTime.split(":")[1])) - (parseInt(s.startTime.split(":")[0]) * 60 + parseInt(s.startTime.split(":")[1]))) / s.slotDuration)} slots available
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {schedules.length > 0 && (
        <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? "Saving..." : "Save Schedule"}
        </button>
      )}
    </div>
  );
}
