import Link from "next/link";
import { Stethoscope, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-linear-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
                <Stethoscope size={18} className="text-white" />
              </div>
              <span className="font-bold text-xl text-white">MediBook</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Connecting patients with top healthcare professionals. Book appointments online, receive reminders, and manage your health journey.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary-600 transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { href: "/doctors", label: "Find Doctors" },
                { href: "/booking", label: "Book Appointment" },
                { href: "/about", label: "About Us" },
                { href: "/auth/signup", label: "Register" },
                { href: "/auth/signin", label: "Login" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Specialties */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Specialties</h4>
            <ul className="space-y-2.5">
              {["Cardiologist", "Dermatologist", "Pediatrician", "Neurologist", "Orthopedic Surgeon", "General Physician"].map((s) => (
                <li key={s}>
                  <Link href={`/doctors?specialty=${s}`} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <MapPin size={16} className="text-primary-400 mt-0.5 shrink-0" />
                Durbarmarg, Kathmandu, Nepal
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Phone size={16} className="text-primary-400 shrink-0" />
                +977-1-4444444
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Mail size={16} className="text-primary-400 shrink-0" />
                hello@medibook.com
              </li>
            </ul>
            <div className="mt-6 p-4 bg-gray-800 rounded-xl">
              <p className="text-xs text-gray-400 mb-2">Emergency Hotline</p>
              <p className="text-white font-bold text-lg">+977-1-5555555</p>
              <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                Available 24/7
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">© 2026 MediBook. All rights reserved.</p>
          <div className="flex gap-6">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((t) => (
              <a key={t} href="#" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
