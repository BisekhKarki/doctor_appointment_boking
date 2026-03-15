import Link from "next/link";
import { MapPin, Star, Clock, BadgeCheck } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface DoctorCardProps {
  doctor: {
    id: string;
    specialty: string;
    experience: number;
    consultationFee: number;
    rating: number;
    totalReviews: number;
    clinicName?: string | null;
    clinicAddress?: string | null;
    qualifications: string[];
    user: {
      name: string | null;
      image?: string | null;
    };
  };
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
  const initials = doctor.user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2) || "DR";

  const gradients = [
    "from-blue-400 to-blue-600",
    "from-teal-400 to-teal-600",
    "from-violet-400 to-violet-600",
    "from-rose-400 to-rose-600",
    "from-amber-400 to-amber-600",
    "from-emerald-400 to-emerald-600",
  ];
  const gradient = gradients[doctor.id.charCodeAt(0) % gradients.length];

  return (
    <div className="card-hover group border rounded-2xl shadow-md">
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start gap-4">
          {doctor.user.image ? (
            <img
              src={doctor.user.image}
              alt={doctor.user.name || "Doctor"}
              className="w-16 h-16 rounded-2xl object-cover shadow-md"
            />
          ) : (
            <div className={`w-16 h-16 rounded-2xl bg-linear-to-br ${gradient} flex items-center justify-center text-white font-bold text-xl shadow-md`}>
              {initials}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <h3 className="font-bold text-gray-900 truncate">{doctor.user.name}</h3>
              <BadgeCheck size={16} className="text-primary-500 shrink-0" />
            </div>
            <p className="text-primary-600 text-sm font-semibold">{doctor.specialty}</p>
            <p className="text-gray-400 text-xs mt-0.5">
              {doctor.qualifications.slice(0, 2).join(" • ")}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="text-center p-2 bg-gray-50 rounded-xl">
            <p className="text-sm font-bold text-gray-900">{doctor.experience}+</p>
            <p className="text-xs text-gray-400">Years Exp</p>
          </div>
          <div className="text-center p-2 bg-yellow-50 rounded-xl">
            <p className="text-sm font-bold text-gray-900 flex items-center justify-center gap-0.5">
              <Star size={11} className="text-yellow-400 fill-yellow-400" />
              {doctor.rating.toFixed(1)}
            </p>
            <p className="text-xs text-gray-400">{doctor.totalReviews} reviews</p>
          </div>
          <div className="text-center p-2 bg-green-50 rounded-xl">
            <p className="text-sm font-bold text-gray-900">
              NPR {doctor.consultationFee.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400">Fee</p>
          </div>
        </div>

        {/* Location */}
        {doctor.clinicAddress && (
          <div className="mt-3 flex items-center gap-1.5 text-gray-400 text-xs">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">{doctor.clinicAddress}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 pb-6 flex gap-2">
        <Link
          href={`/doctors/${doctor.id}`}
          className="flex-1 text-center py-2.5 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          View Profile
        </Link>
        <Link
          href={`/booking?doctorId=${doctor.id}`}
          className="flex-1 text-center py-2.5 px-4 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors shadow-sm"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
}
