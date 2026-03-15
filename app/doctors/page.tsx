import { prisma } from "@/lib/prisma";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import DoctorCard from "@/components/ui/doctor-card";
import DoctorsFilter from "@/components/ui/doctors-filter";
import { SPECIALTIES } from "@/lib/utils";
import { Search } from "lucide-react";

interface SearchParams {
  specialty?: string;
  search?: string;
  minFee?: string;
  maxFee?: string;
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { specialty, search, minFee, maxFee } = await searchParams; 

  const where: any = { isActive: true };
  if (specialty) where.specialty = specialty;
  if (search) {
    where.OR = [
      { user: { name: { contains: search, mode: "insensitive" } } },
      { specialty: { contains: search, mode: "insensitive" } },
      { clinicName: { contains: search, mode: "insensitive" } },
    ];
  }

  const doctors = await prisma.doctor.findMany({
    where,
    include: { user: { select: { name: true, email: true, image: true } } },
    orderBy: { rating: "desc" },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Hero */}
      <div className="bg-linear-to-r from-primary-600 to-teal-600 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold font-display mb-3">Find Your Doctor</h1>
          <p className="text-blue-100 text-lg">Browse {doctors.length}+ verified specialists</p>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters sidebar */}
          <aside className="w-full lg:w-64 shrink-0">
            <DoctorsFilter specialties={SPECIALTIES} />
          </aside>
          {/* Results */}
          <main className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-500 text-sm">
                Showing <span className="font-semibold text-gray-900">{doctors.length}</span> doctors
                {specialty && (
                  <span> in <span className="text-primary-600 font-semibold">{specialty}</span></span>
                )}
              </p>
            </div>
            {doctors.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No doctors found</h3>
                <p className="text-gray-500">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {doctors.map((doctor:any) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}