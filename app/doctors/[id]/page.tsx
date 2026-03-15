import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Star, MapPin, Phone, Mail, Clock, BadgeCheck, Calendar, Award, ChevronRight } from "lucide-react";
import { DAYS_OF_WEEK } from "@/lib/utils";

export default async function DoctorProfilePage({   params,
}: {
  params: Promise<{ id: string }>; 
}) {
  const { id } = await params;
  const doctor = await prisma.doctor.findUnique({
    where: { id: id },
    include: {
      user: { select: { name: true, email: true, image: true, phone: true } },
      schedules: { where: { isActive: true }, orderBy: { dayOfWeek: "asc" } },
      reviews: {
        include: { patient: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!doctor) notFound();

  const initials = doctor.user.name?.split(" ").map((n:any) => n[0]).join("").slice(0, 2) || "DR";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="w-24 h-24 rounded-2xl bg-linear-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shrink-0">
                  {initials}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl font-bold text-gray-900 font-display">{doctor.user.name}</h1>
                    <BadgeCheck size={20} className="text-primary-500" />
                  </div>
                  <p className="text-primary-600 font-semibold mt-0.5">{doctor.specialty}</p>
                  <p className="text-gray-400 text-sm mt-1">{doctor.qualifications.join(" • ")}</p>

                  <div className="flex flex-wrap gap-4 mt-4">
                    <div className="flex items-center gap-1.5">
                      <Star size={16} className="text-yellow-400 fill-yellow-400" />
                      <span className="font-semibold text-gray-900">{doctor.rating.toFixed(1)}</span>
                      <span className="text-gray-400 text-sm">({doctor.totalReviews} reviews)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500 text-sm">
                      <Award size={16} className="text-primary-500" />
                      {doctor.experience}+ years experience
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bio */}
            {doctor.bio && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3">About</h2>
                <p className="text-gray-600 leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {/* Schedule */}
            {doctor.schedules.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-primary-500" /> Operating Hours
                </h2>
                <div className="space-y-2">
                  {doctor.schedules.map((s:any) => (
                    <div key={s.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <span className="text-gray-600 text-sm font-medium">{DAYS_OF_WEEK[s.dayOfWeek]}</span>
                      <span className="text-gray-900 text-sm font-semibold">
                        {s.startTime} – {s.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {doctor.reviews.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Star size={18} className="text-yellow-400 fill-yellow-400" /> Patient Reviews
                </h2>
                <div className="space-y-4">
                  {doctor.reviews.map((review:any) => (
                    <div key={review.id} className="border-b border-gray-50 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-gray-900 text-sm">{review.patient.user.name}</span>
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={12} className={i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} />
                          ))}
                        </div>
                      </div>
                      {review.comment && <p className="text-gray-500 text-sm">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Booking sidebar */}
          <div className="space-y-5">
            {/* Fee & CTA */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-20">
              <div className="text-center mb-5">
                <p className="text-3xl font-bold text-gray-900">NPR {doctor.consultationFee.toLocaleString()}</p>
                <p className="text-gray-400 text-sm mt-1">Consultation Fee</p>
              </div>
              <Link
                href={`/booking?doctorId=${doctor.id}`}
                className="w-full btn-primary flex items-center justify-center gap-2 text-center"
              >
                <Calendar size={18} />
                Book Appointment
                <ChevronRight size={16} />
              </Link>
              <p className="text-center text-xs text-gray-400 mt-3">Free cancellation up to 24h before</p>
            </div>

            {/* Clinic Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Clinic Information</h3>
              <div className="space-y-3">
                {doctor.clinicName && (
                  <div className="flex items-start gap-2.5">
                    <Award size={15} className="text-primary-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Clinic</p>
                      <p className="text-sm font-semibold text-gray-900">{doctor.clinicName}</p>
                    </div>
                  </div>
                )}
                {doctor.clinicAddress && (
                  <div className="flex items-start gap-2.5">
                    <MapPin size={15} className="text-primary-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Address</p>
                      <p className="text-sm font-semibold text-gray-900">{doctor.clinicAddress}</p>
                    </div>
                  </div>
                )}
                {doctor.clinicPhone && (
                  <div className="flex items-center gap-2.5">
                    <Phone size={15} className="text-primary-500 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Phone</p>
                      <p className="text-sm font-semibold text-gray-900">{doctor.clinicPhone}</p>
                    </div>
                  </div>
                )}
                {doctor.user.email && (
                  <div className="flex items-center gap-2.5">
                    <Mail size={15} className="text-primary-500 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Email</p>
                      <p className="text-sm font-semibold text-gray-900 break-all">{doctor.user.email}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
