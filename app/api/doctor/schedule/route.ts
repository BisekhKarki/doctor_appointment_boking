import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doctor = await prisma.doctor.findUnique({ where: { userId: session.user.id } });
  if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });

  const schedules = await prisma.schedule.findMany({
    where: { doctorId: doctor.id },
    orderBy: { dayOfWeek: "asc" },
  });

  return NextResponse.json({ schedules });
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doctor = await prisma.doctor.findUnique({ where: { userId: session.user.id } });
  if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });

  const { schedules } = await req.json();

  // Delete existing and recreate
  await prisma.schedule.deleteMany({ where: { doctorId: doctor.id } });

  const created = await Promise.all(
    schedules.map((s: any) =>
      prisma.schedule.create({
        data: {
          doctorId: doctor.id,
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          slotDuration: s.slotDuration,
          isActive: s.isActive,
        },
      })
    )
  );

  return NextResponse.json({ schedules: created });
}
