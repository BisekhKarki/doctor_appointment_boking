"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, Calendar, Users, UserCheck, Settings, LogOut, Stethoscope, ChevronRight, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props { user: { name?: string | null; email?: string | null } }

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/appointments", label: "Appointments", icon: Calendar },
  { href: "/admin/doctors", label: "Doctors", icon: UserCheck },
  { href: "/admin/patients", label: "Patients", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar({ user }: Props) {
  const pathname = usePathname();
  return (
    <aside className="w-64 bg-gray-900 text-white shrink-0 min-h-screen flex flex-col">
      <div className="p-5 border-b border-gray-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-linear-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
            <Stethoscope size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-white">MediBook</span>
        </Link>
      </div>

      <div className="p-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-500 to-primary-500 flex items-center justify-center text-white font-bold text-sm">
            {user.name?.charAt(0) || "A"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{user.name}</p>
            <span className="text-xs bg-violet-500/30 text-violet-300 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 w-fit">
              <Shield size={10} /> Admin
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className={cn("flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                active ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon size={18} className={active ? "text-primary-400" : "text-gray-500 group-hover:text-gray-300"} />
              {label}
              {active && <ChevronRight size={14} className="ml-auto text-gray-500" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all">
          <LogOut size={18} />Sign Out
        </button>
      </div>
    </aside>
  );
}
