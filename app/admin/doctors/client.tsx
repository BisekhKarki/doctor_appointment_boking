"use client";

import { useState } from "react";
import { UserCheck, UserX, Star, Search, Loader2, BadgeCheck } from "lucide-react";
import { toast } from "@/components/ui/toaster";

interface Doctor {
  id: string;
  specialty: string;
  experience: number;
  consultationFee: number;
  rating: number;
  isActive: boolean;
  qualifications: string[];
  user: { name: string | null; email: string; phone: string | null; createdAt: Date };
  _count: { appointments: number };
}

export default function AdminDoctorsClient({ doctors: initial }: { doctors: Doctor[] }) {
  const [doctors, setDoctors] = useState(initial);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState<string | null>(null);

  const toggle = async (doctorId: string, isActive: boolean) => {
    setLoading(doctorId);
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (res.ok) {
        setDoctors(doctors.map((d) => d.id === doctorId ? { ...d, isActive: !isActive } : d));
        toast("success", isActive ? "Doctor deactivated" : "Doctor activated");
      } else {
        toast("error", "Update failed");
      }
    } catch {
      toast("error", "Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  const filtered = doctors.filter((d) =>
    !search ||
    d.user.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialty.toLowerCase().includes(search.toLowerCase()) ||
    d.user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Doctors</h1>
          <p className="text-gray-500 mt-1">{doctors.length} registered doctors</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-9 text-sm w-64" placeholder="Search doctors..." />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {["Doctor", "Specialty", "Experience", "Fee", "Appointments", "Rating", "Status", "Action"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((doc) => (
              <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-linear-to-br from-teal-400 to-primary-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {doc.user.name?.charAt(0) || "D"}
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <p className="font-semibold text-gray-900 text-sm">{doc.user.name}</p>
                        {doc.isActive && <BadgeCheck size={13} className="text-teal-500" />}
                      </div>
                      <p className="text-gray-400 text-xs">{doc.user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-gray-700">{doc.specialty}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{doc.experience}y</td>
                <td className="px-4 py-4 text-sm text-gray-700">NPR {doc.consultationFee.toLocaleString()}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{doc._count.appointments}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1 text-sm">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    {doc.rating.toFixed(1)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className={`badge text-xs ${doc.isActive ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-600 border-gray-200"}`}>
                    {doc.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <button
                    onClick={() => toggle(doc.id, doc.isActive)}
                    disabled={loading === doc.id}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      doc.isActive
                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                        : "bg-green-100 text-green-700 hover:bg-green-200"
                    }`}
                  >
                    {loading === doc.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : doc.isActive ? (
                      <><UserX size={12} /> Deactivate</>
                    ) : (
                      <><UserCheck size={12} /> Activate</>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">No doctors found</div>
        )}
      </div>
    </div>
  );
}
