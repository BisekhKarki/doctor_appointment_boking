"use client";

import { useState, useEffect } from "react";
import { Loader2, Save, Plus, X } from "lucide-react";
import { toast } from "@/components/ui/toaster";
import { SPECIALTIES } from "@/lib/utils";

export default function DoctorProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [qualInput, setQualInput] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    specialty: "", bio: "", experience: "",
    consultationFee: "", qualifications: [] as string[],
    clinicName: "", clinicAddress: "", clinicPhone: "",
  });

  useEffect(() => {
    fetch("/api/users/profile")
      .then((r) => r.json())
      .then((data) => {
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          specialty: data.doctor?.specialty || "",
          bio: data.doctor?.bio || "",
          experience: data.doctor?.experience?.toString() || "",
          consultationFee: data.doctor?.consultationFee?.toString() || "",
          qualifications: data.doctor?.qualifications || [],
          clinicName: data.doctor?.clinicName || "",
          clinicAddress: data.doctor?.clinicAddress || "",
          clinicPhone: data.doctor?.clinicPhone || "",
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const addQual = () => {
    if (qualInput.trim() && !form.qualifications.includes(qualInput.trim())) {
      setForm({ ...form, qualifications: [...form.qualifications, qualInput.trim()] });
      setQualInput("");
    }
  };

  const removeQual = (q: string) => {
    setForm({ ...form, qualifications: form.qualifications.filter((x) => x !== q) });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) toast("success", "Profile updated successfully");
      else toast("error", "Failed to update profile");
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">Doctor Profile</h1>
        <p className="text-gray-500 mt-1">Update your professional information visible to patients</p>
      </div>

      <form onSubmit={save} className="space-y-6">
        {/* Personal */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="Dr. Full Name" />
            </div>
            <div>
              <label className="label">Email (readonly)</label>
              <input value={form.email} className="input bg-gray-50 cursor-not-allowed" readOnly disabled />
            </div>
            <div>
              <label className="label">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="+977-98XXXXXXXX" />
            </div>
          </div>
        </div>

        {/* Professional */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Professional Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Specialty</label>
              <select value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className="input">
                <option value="">Select specialty</option>
                {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Years of Experience</label>
              <input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="input" placeholder="10" min="0" />
            </div>
            <div>
              <label className="label">Consultation Fee (NPR)</label>
              <input type="number" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} className="input" placeholder="1500" min="0" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Qualifications</label>
              <div className="flex gap-2 mb-2">
                <input
                  value={qualInput}
                  onChange={(e) => setQualInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addQual())}
                  className="input flex-1"
                  placeholder="e.g., MBBS, MD Cardiology"
                />
                <button type="button" onClick={addQual} className="btn-primary py-2.5 px-4 flex items-center gap-1">
                  <Plus size={16} /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.qualifications.map((q) => (
                  <span key={q} className="flex items-center gap-1 bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                    {q}
                    <button type="button" onClick={() => removeQual(q)} className="hover:text-teal-900">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Bio / About</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="input min-h-32 resize-none"
                placeholder="Write a brief professional bio visible to patients..."
              />
            </div>
          </div>
        </div>

        {/* Clinic */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Clinic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Clinic Name</label>
              <input value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} className="input" placeholder="My Clinic" />
            </div>
            <div>
              <label className="label">Clinic Phone</label>
              <input value={form.clinicPhone} onChange={(e) => setForm({ ...form, clinicPhone: e.target.value })} className="input" placeholder="+977-1-XXXXXXX" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Clinic Address</label>
              <input value={form.clinicAddress} onChange={(e) => setForm({ ...form, clinicAddress: e.target.value })} className="input" placeholder="Street, Area, City, Nepal" />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
