import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import DoctorCard from "@/components/ui/doctor-card";
import {
  Calendar,
  Clock,
  Shield,
  Star,
  ChevronRight,
  Bell,
  Video,
  MapPin,
  Users,
  Award,
} from "lucide-react";

export default async function HomePage() {
  const session = await auth();

  const doctors = await prisma.doctor.findMany({
    where: { isActive: true },
    include: {
      user: { select: { name: true, email: true, image: true } },
    },
    take: 6,
    orderBy: { rating: "desc" },
  });

  const stats = await Promise.all([
    prisma.doctor.count({ where: { isActive: true } }),
    prisma.patient.count(),
    prisma.appointment.count({ where: { status: "COMPLETED" } }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-gradient medical-pattern relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-blue-700 to-teal-600/60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white space-y-8 animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-semibold">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Trusted by 10,000+ Patients in Nepal
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight font-display">
                Book Doctor
                <br />
                <span className="text-yellow-300">Appointments</span>
                <br />
                Instantly
              </h1>
              <p className="text-xl text-blue-100 leading-relaxed max-w-xl">
                Connect with top specialists, schedule appointments online, and receive automated
                reminders. Your health journey, simplified.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95"
                >
                  <Calendar size={20} />
                  Book Appointment
                  <ChevronRight size={16} />
                </Link>
                <Link
                  href="/doctors"
                  className="inline-flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm text-white font-bold px-8 py-4 rounded-xl hover:bg-white/30 transition-all duration-200 border border-white/30"
                >
                  <Users size={20} />
                  Find Doctors
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-4">
                {[
                  { icon: Shield, text: "Verified Doctors" },
                  { icon: Clock, text: "24/7 Support" },
                  { icon: Bell, text: "Auto Reminders" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-2 rounded-lg text-sm text-white"
                  >
                    <Icon size={14} className="text-yellow-300" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* Stats card */}
            <div className="hidden lg:grid grid-cols-2 gap-4 animate-fade-in">
              {[
                {
                  value: stats[0] + "+",
                  label: "Expert Doctors",
                  icon: Award,
                  color: "from-blue-500 to-blue-600",
                },
                {
                  value: stats[1] + "+",
                  label: "Happy Patients",
                  icon: Users,
                  color: "from-teal-500 to-teal-600",
                },
                {
                  value: stats[2] + "+",
                  label: "Appointments",
                  icon: Calendar,
                  color: "from-violet-500 to-violet-600",
                },
                {
                  value: "4.8★",
                  label: "Average Rating",
                  icon: Star,
                  color: "from-amber-500 to-amber-600",
                },
              ].map(({ value, label, icon: Icon, color }) => (
                <div
                  key={label}
                  className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white border border-white/20 hover:bg-white/30 transition-all duration-300"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-linear-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}
                  >
                    <Icon size={24} className="text-white" />
                  </div>
                  <div className="text-3xl font-bold">{value}</div>
                  <div className="text-blue-100 text-sm mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 20C1440 20 1080 80 720 80C360 80 0 20 0 20L0 80Z" fill="#f9fafb" />
          </svg>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Book your appointment in 3 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-0.5 bg-linear-to-r from-primary-200 to-primary-300" />
            {[
              {
                step: "01",
                icon: "🔍",
                title: "Find a Doctor",
                desc: "Browse our verified specialists by specialty, location, or availability.",
              },
              {
                step: "02",
                icon: "📅",
                title: "Book a Slot",
                desc: "Choose a convenient time slot from the doctor's available schedule.",
              },
              {
                step: "03",
                icon: "✅",
                title: "Get Confirmation",
                desc: "Receive instant confirmation and automated reminders via email.",
              },
            ].map(({ step, icon, title, desc }, i) => (
              <div key={title} className="relative text-center group">
                <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-2xl shadow-md flex items-center justify-center text-4xl group-hover:shadow-lg group-hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                  {icon}
                </div>
                <div className="absolute top-0 right-1/4 w-8 h-8 bg-primary-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
                  {step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 max-w-xs mx-auto">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="section-title">Top Specialists</h2>
              <p className="section-subtitle">Book with our most-reviewed doctors</p>
            </div>
            <Link
              href="/doctors"
              className="hidden sm:flex items-center gap-1 text-primary-600 font-semibold hover:text-primary-700 transition-colors"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor:any) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
          <div className="text-center mt-10 sm:hidden">
            <Link href="/doctors" className="btn-outline">
              View All Doctors
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-subtitle">Comprehensive tools for patients and doctors</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Calendar,
                title: "Online Booking",
                desc: "Schedule appointments 24/7 from anywhere. No phone calls needed.",
                color: "bg-blue-100 text-blue-600",
              },
              {
                icon: Bell,
                title: "Auto Reminders",
                desc: "Automated email reminders to reduce no-shows and keep you on track.",
                color: "bg-purple-100 text-purple-600",
              },
              {
                icon: Video,
                title: "Video Consultations",
                desc: "Consult with doctors from the comfort of your home via video call.",
                color: "bg-green-100 text-green-600",
              },
              {
                icon: Shield,
                title: "Verified Doctors",
                desc: "All doctors are verified with their credentials and qualifications.",
                color: "bg-red-100 text-red-600",
              },
              {
                icon: MapPin,
                title: "Clinic Locations",
                desc: "Find doctors near you with integrated map and location info.",
                color: "bg-amber-100 text-amber-600",
              },
              {
                icon: Star,
                title: "Patient Reviews",
                desc: "Read genuine reviews from verified patients to choose wisely.",
                color: "bg-teal-100 text-teal-600",
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                  <Icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-linear-to-br from-blue-600 to-teal-700/80 ">
        <div className="max-w-4xl mx-auto   px-4 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 font-display">
            Ready to Book Your Appointment?
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Join thousands of patients who trust MediBook for their healthcare needs.
          </p>
          <div 
          className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href={session ? "/booking" : "/auth/signup"}
              className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              <Calendar size={20} />
              {session ? "Book Now" : "Get Started Free"}
            </Link>
            {!session && (
              <Link
                href="/auth/signin"
                className="inline-flex items-center justify-center gap-2 bg-white/20 text-white font-bold px-8 py-4 rounded-xl hover:bg-white/30 transition-all border border-white/30"
              >
                Already have an account? Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
