import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const doctorId = searchParams.get("doctorId");
  const date = searchParams.get("date");

  if (!doctorId || !date) {
    return NextResponse.json({ bookedSlots: [] });
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId,
      date: new Date(date),
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    select: { startTime: true },
  });

  return NextResponse.json({
    bookedSlots: appointments.map((a) => a.startTime),
  });
}
