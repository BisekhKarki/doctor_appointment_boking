import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const specialty = searchParams.get("specialty");
  const search = searchParams.get("search");
  const activeOnly = searchParams.get("activeOnly") !== "false";

  const where: any = {};
  if (activeOnly) where.isActive = true;
  if (specialty) where.specialty = specialty;
  if (search) {
    where.OR = [
      { user: { name: { contains: search, mode: "insensitive" } } },
      { specialty: { contains: search, mode: "insensitive" } },
    ];
  }

  const doctors = await prisma.doctor.findMany({
    where,
    include: {
      user: { select: { name: true, email: true, image: true } },
      schedules: { where: { isActive: true } },
    },
    orderBy: { rating: "desc" },
  });

  return NextResponse.json({ doctors });
}
