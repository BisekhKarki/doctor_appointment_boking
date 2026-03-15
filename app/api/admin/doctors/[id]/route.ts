import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
   const { id } = await params;
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const doctor = await prisma.doctor.update({
    where: { id: id },
    data: { isActive: body.isActive },
  });
  return NextResponse.json({ doctor });
}
