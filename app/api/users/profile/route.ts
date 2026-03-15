import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      patient: true,
      doctor: true,
    },
  });

  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const role = session.user.role as string;

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: body.name,
      phone: body.phone,
    },
  });

  if (role === "PATIENT") {
    const patient = await prisma.patient.findUnique({ where: { userId: session.user.id } });
    if (patient) {
      await prisma.patient.update({
        where: { userId: session.user.id },
        data: {
          dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
          gender: body.gender,
          bloodGroup: body.bloodGroup,
          address: body.address,
          emergencyContact: body.emergencyContact,
          medicalHistory: body.medicalHistory,
        },
      });
    }
  } else if (role === "DOCTOR") {
    const doctor = await prisma.doctor.findUnique({ where: { userId: session.user.id } });
    if (doctor) {
      await prisma.doctor.update({
        where: { userId: session.user.id },
        data: {
          specialty: body.specialty,
          bio: body.bio,
          consultationFee: body.consultationFee ? parseFloat(body.consultationFee) : undefined,
          clinicName: body.clinicName,
          clinicAddress: body.clinicAddress,
          clinicPhone: body.clinicPhone,
          qualifications: body.qualifications,
          experience: body.experience ? parseInt(body.experience) : undefined,
        },
      });
    }
  }

  return NextResponse.json({ message: "Profile updated" });
}
