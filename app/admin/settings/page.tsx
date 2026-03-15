"use client";

import { useState } from "react";
import { Save, Loader2, Settings } from "lucide-react";
import { toast } from "@/components/ui/toaster";

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    appName: "MediBook",
    supportEmail: "support@medibook.com",
    supportPhone: "+977-1-4444444",
    currency: "NPR",
    emailNotifications: true,
    smsNotifications: false,
    maintenanceMode: false,
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Simulate save
    await new Promise((r) => setTimeout(r, 1000));
    toast("success", "Settings saved successfully");
    setSaving(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-display">Settings</h1>
        <p className="text-gray-500 mt-1">Configure platform settings</p>
      </div>

      <form onSubmit={save} className="space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
            <Settings size={18} className="text-primary-600" /> General Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">App Name</label>
              <input value={form.appName} onChange={(e) => setForm({ ...form, appName: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Currency</label>
              <select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="input">
                <option>NPR</option>
                <option>USD</option>
                <option>INR</option>
              </select>
            </div>
            <div>
              <label className="label">Support Email</label>
              <input type="email" value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Support Phone</label>
              <input value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} className="input" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Notification Settings</h2>
          <div className="space-y-4">
            {[
              { key: "emailNotifications", label: "Email Notifications", desc: "Send email confirmations and reminders" },
              { key: "smsNotifications", label: "SMS Notifications", desc: "Send SMS reminders (requires SMS provider)" },
              { key: "maintenanceMode", label: "Maintenance Mode", desc: "Show maintenance page to all visitors" },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{label}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, [key]: !(form as any)[key] })}
                  className={`relative w-12 h-6 rounded-full transition-colors ${(form as any)[key] ? "bg-primary-600" : "bg-gray-200"}`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${(form as any)[key] ? "translate-x-6" : ""}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}
