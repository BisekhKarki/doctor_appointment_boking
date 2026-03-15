import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendAppointmentConfirmation, sendDoctorNotification } from "@/lib/email";
import { formatDate, formatTime } from "@/lib/utils";
import { addMinutes, format } from "date-fns";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { doctorId, patientId, date, startTime, type, reason, notes } = await req.json();

    if (!doctorId || !patientId || !date || !startTime) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Get doctor schedule to calculate end time
    const localDate = new Date(date + "T12:00:00");
    const dayOfWeek = localDate.getDay();
    const schedule = await prisma.schedule.findFirst({
      where: { doctorId, dayOfWeek, isActive: true },
    });

    const slotDuration = schedule?.slotDuration || 30;
    const [h, m] = startTime.split(":").map(Number);
    const endDate = addMinutes(new Date(2000, 0, 1, h, m), slotDuration);
    const endTime = format(endDate, "HH:mm");

    // Check for conflicts
    const existing = await prisma.appointment.findFirst({
      where: {
        doctorId,
        date: new Date(date),
        startTime,
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    });

    if (existing) {
      return NextResponse.json({ error: "This time slot is already booked" }, { status: 409 });
    }

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        doctorId,
        patientId,
        date: new Date(date),
        startTime,
        endTime,
        status: "CONFIRMED",
        type: type || "In-Person",
        reason,
        notes,
      },
      include: {
        doctor: {
          include: { user: { select: { name: true, email: true } } },
        },
        patient: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
    });

    // Send confirmation email (don't block response)
    sendAppointmentConfirmation({
      patientName: appointment.patient.user.name || "Patient",
      patientEmail: appointment.patient.user.email,
      doctorName: appointment.doctor.user.name || "Doctor",
      specialty: appointment.doctor.specialty,
      date: formatDate(appointment.date),
      time: formatTime(startTime),
      clinicName: appointment.doctor.clinicName || undefined,
      clinicAddress: appointment.doctor.clinicAddress || undefined,
      appointmentId: appointment.id,
      type: appointment.type,
    }).catch(console.error);

    // Notify doctor
    sendDoctorNotification(
      appointment.doctor.user.email,
      appointment.doctor.user.name || "Doctor",
      appointment.patient.user.name || "Patient",
      formatDate(appointment.date),
      formatTime(startTime),
      reason
    ).catch(console.error);

    // Log notification
    await prisma.notification.create({
      data: {
        appointmentId: appointment.id,
        type: "EMAIL",
        recipient: appointment.patient.user.email,
        subject: "Appointment Confirmation",
        message: `Appointment confirmed with ${appointment.doctor.user.name} on ${formatDate(appointment.date)} at ${formatTime(startTime)}`,
        status: "SENT",
        sentAt: new Date(),
      },
    });

    return NextResponse.json({ appointment, message: "Appointment booked successfully" });
  } catch (error) {
    console.error("Appointment creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const role = session.user.role as string;

    let where: any = {};

    if (role === "PATIENT") {
      const patient = await prisma.patient.findUnique({ where: { userId: session.user.id } });
      if (!patient) return NextResponse.json({ appointments: [] });
      where.patientId = patient.id;
    } else if (role === "DOCTOR") {
      const doctor = await prisma.doctor.findUnique({ where: { userId: session.user.id } });
      if (!doctor) return NextResponse.json({ appointments: [] });
      where.doctorId = doctor.id;
    }

    if (status) where.status = status;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        doctor: { include: { user: { select: { name: true, email: true } } } },
        patient: { include: { user: { select: { name: true, email: true, phone: true } } } },
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
