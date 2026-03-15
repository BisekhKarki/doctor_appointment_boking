import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password, role } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userRole = role === "DOCTOR" ? "DOCTOR" : "PATIENT";

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: userRole,
      },
    });

    // Create role-specific profile
    if (userRole === "PATIENT") {
      await prisma.patient.create({
        data: { userId: user.id },
      });
    } else if (userRole === "DOCTOR") {
      await prisma.doctor.create({
        data: {
          userId: user.id,
          specialty: "General Physician",
          qualifications: ["MBBS"],
          isActive: false, // Needs admin activation
        },
      });
    }

    return NextResponse.json({ message: "Account created successfully", userId: user.id });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
