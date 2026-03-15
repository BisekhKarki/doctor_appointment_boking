import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import Link from "next/link";
import { Shield, Clock, Star, Users, Award, Heart, CheckCircle } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="bg-linear-to-r from-blue-600 to-teal-600  py-20">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-bold font-display mb-4">
            About MediBook
          </h1>
          <p className="text-blue-100 text-xl leading-relaxed max-w-2xl mx-auto">
            Transforming healthcare access in Nepal by connecting patients with top specialists through seamless online appointment booking.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 font-display mb-4">Our Mission</h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-6">
                MediBook was founded with a simple yet powerful mission: to make quality healthcare accessible to everyone in Nepal. We believe that scheduling a doctor's appointment shouldn't be a challenge.
              </p>
              <p className="text-gray-500 leading-relaxed mb-6">
                Our platform bridges the gap between patients and healthcare professionals, offering a seamless, digital-first experience that saves time and reduces friction in the healthcare journey.
              </p>
              <div className="space-y-3">
                {[
                  "Verified medical professionals",
                  "Instant online booking, 24/7",
                  "Automated reminders to reduce no-shows",
                  "Secure patient data management",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-gray-600">
                    <CheckCircle size={18} className="text-green-500 shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, label: "Verified Doctors", value: "100%", color: "bg-blue-50 text-blue-600" },
                { icon: Users, label: "Happy Patients", value: "10K+", color: "bg-teal-50 text-teal-600" },
                { icon: Star, label: "Avg. Rating", value: "4.8★", color: "bg-amber-50 text-amber-600" },
                { icon: Clock, label: "Uptime", value: "99.9%", color: "bg-green-50 text-green-600" },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-2xl p-6 text-center">
                  <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mx-auto mb-3`}>
                    <Icon size={24} />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                  <p className="text-gray-500 text-sm mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 font-display">Our Values</h2>
            <p className="text-gray-500 mt-3">The principles that guide everything we do</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Heart,
                title: "Patient First",
                desc: "Every decision we make starts with asking: how does this benefit our patients? We are committed to delivering the best possible healthcare experience.",
                color: "bg-red-100 text-red-600",
              },
              {
                icon: Shield,
                title: "Trust & Safety",
                desc: "All doctors on our platform are verified and credentialed. Your health data is encrypted and protected with the highest security standards.",
                color: "bg-blue-100 text-blue-600",
              },
              {
                icon: Award,
                title: "Excellence",
                desc: "We partner only with qualified, experienced medical professionals who are committed to delivering excellent care to every patient.",
                color: "bg-amber-100 text-amber-600",
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                  <Icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 hero-gradient">
        <div className="max-w-3xl mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-bold font-display mb-4">Join MediBook Today</h2>
          <p className="text-blue-100 mb-8">Start your journey towards better healthcare management</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/auth/signup" className="bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-all shadow-lg">
              Create Free Account
            </Link>
            <Link href="/doctors" className="bg-white/20 text-white font-bold px-8 py-4 rounded-xl hover:bg-white/30 transition-all border border-white/30">
              Browse Doctors
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
