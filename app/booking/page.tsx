import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import BookingForm from "@/components/forms/booking-form";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ doctorId?: string }>;
}) {
  const { doctorId } = await searchParams; // <-- await here

  const session = await auth();
  if (!session) redirect("/auth/signin?callbackUrl=/booking");

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
  });

  if (!patient) redirect("/patient/profile");

  const doctors = await prisma.doctor.findMany({
    where: { isActive: true },
    include: {
      user: { select: { name: true } },
      schedules: { where: { isActive: true } },
    },
    orderBy: { rating: "desc" },
  });

  const preselectedDoctor = doctorId
    ? doctors.find((d:any) => d.id === doctorId)
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <div className="bg-linear-to-r from-primary-600 to-teal-600 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h1 className="text-3xl font-bold font-display mb-2">Book an Appointment</h1>
          <p className="text-blue-100">Choose your doctor, date, and time slot</p>
        </div>
      </div>
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <BookingForm
          doctors={doctors}
          patientId={patient.id}
          preselectedDoctorId={preselectedDoctor?.id}
        />
      </main>
      <Footer />
    </div>
  );
}