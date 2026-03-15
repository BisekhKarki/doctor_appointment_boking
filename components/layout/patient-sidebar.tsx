"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, Calendar, User, Bell, LogOut, Stethoscope, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user: { name?: string | null; email?: string | null; role?: string };
}

const navItems = [
  { href: "/patient", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/patient/appointments", label: "My Appointments", icon: Calendar },
  { href: "/patient/profile", label: "My Profile", icon: User },
];

export default function PatientSidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-gray-100 shadow-sm shrink-0 min-h-screen flex flex-col">
      {/* Brand */}
      <div className="p-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-linear-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
            <Stethoscope size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg gradient-text">MediBook</span>
        </Link>
      </div>

      {/* User info */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
            {user.name?.charAt(0) || "P"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-sm truncate">{user.name}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                active
                  ? "bg-primary-50 text-primary-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon size={18} className={active ? "text-primary-600" : "text-gray-400 group-hover:text-gray-600"} />
              {label}
              {active && <ChevronRight size={14} className="ml-auto text-primary-400" />}
            </Link>
          );
        })}

        <div className="pt-2 border-t border-gray-100 mt-2">
          <Link href="/booking" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-primary-600 hover:bg-primary-50 transition-all">
            <Calendar size={18} className="text-primary-500" />
            Book Appointment
          </Link>
        </div>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
