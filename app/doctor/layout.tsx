import { auth } from "@/auth";
import { redirect } from "next/navigation";
import DoctorSidebar from "@/components/layout/doctor-sidebar";

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || (session.user.role !== "DOCTOR" && session.user.role !== "ADMIN")) {
    redirect("/auth/signin");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DoctorSidebar user={session.user} />
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
