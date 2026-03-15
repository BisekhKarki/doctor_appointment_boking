import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH( req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {
  try {
    const {id} = await params
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { status, doctorNotes } = await req.json();
    const role = session.user.role as string;

    const appointment = await prisma.appointment.findUnique({
      where: { id: id },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });

    if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Authorization check
    if (role === "PATIENT") {
      const patient = await prisma.patient.findUnique({ where: { userId: session.user.id } });
      if (appointment.patientId !== patient?.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (status && !["CANCELLED"].includes(status)) {
        return NextResponse.json({ error: "Patients can only cancel" }, { status: 403 });
      }
    }

    if (role === "DOCTOR") {
      const doctor = await prisma.doctor.findUnique({ where: { userId: session.user.id } });
      if (appointment.doctorId !== doctor?.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const updated = await prisma.appointment.update({
      where: { id: id },
      data: {
        ...(status && { status }),
        ...(doctorNotes !== undefined && { doctorNotes }),
      },
    });

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const appointment = await prisma.appointment.findUnique({
      where: { id: id },
      include: {
        doctor: { include: { user: { select: { name: true, email: true } } } },
        patient: { include: { user: { select: { name: true, email: true, phone: true } } } },
      },
    });

    if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ appointment });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
