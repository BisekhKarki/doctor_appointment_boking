"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, Filter, X } from "lucide-react";

export default function DoctorsFilter({ specialties }: { specialties: string[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [search, setSearch] = useState(sp.get("search") || "");
  const [specialty, setSpecialty] = useState(sp.get("specialty") || "");

  const apply = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (specialty) params.set("specialty", specialty);
    router.push("/doctors?" + params.toString());
  };

  const clear = () => {
    setSearch("");
    setSpecialty("");
    router.push("/doctors");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-5 sticky top-20">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-900 flex items-center gap-2">
          <Filter size={16} className="text-primary-600" />
          Filters
        </h3>
        {(search || specialty) && (
          <button onClick={clear} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <label className="label text-xs">Search</label>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && apply()}
            className="input pl-9 text-sm py-2.5"
            placeholder="Name, specialty..."
          />
        </div>
      </div>

      {/* Specialty */}
      <div>
        <label className="label text-xs">Specialty</label>
        <select
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="input text-sm py-2.5"
        >
          <option value="">All Specialties</option>
          {specialties.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <button onClick={apply} className="w-full btn-primary text-sm py-2.5">
        Apply Filters
      </button>
    </div>
  );
}
