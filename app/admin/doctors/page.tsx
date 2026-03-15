import { prisma } from "@/lib/prisma";
import AdminDoctorsClient from "./client";

export default async function AdminDoctorsPage() {
  const doctors = await prisma.doctor.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true, createdAt: true } },
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return <AdminDoctorsClient doctors={doctors} />;
}
