import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create Admin
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@medibook.com" },
    update: {},
    create: {
      email: "admin@medibook.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin created:", admin.email);

  // Create Doctors
  const doctorData = [
    {
      email: "dr.sharma@medibook.com",
      name: "Dr. Rajesh Sharma",
      specialty: "Cardiologist",
      qualifications: ["MBBS", "MD Cardiology", "FESC"],
      experience: 15,
      bio: "Dr. Rajesh Sharma is a renowned cardiologist with 15 years of experience in treating complex heart conditions. He specializes in interventional cardiology and heart failure management.",
      consultationFee: 1500,
      clinicName: "HeartCare Clinic",
      clinicAddress: "Durbarmarg, Kathmandu, Nepal",
      clinicPhone: "+977-1-4444444",
      rating: 4.8,
      totalReviews: 124,
    },
    {
      email: "dr.patel@medibook.com",
      name: "Dr. Priya Patel",
      specialty: "Dermatologist",
      qualifications: ["MBBS", "MD Dermatology"],
      experience: 8,
      bio: "Dr. Priya Patel is a skilled dermatologist specializing in cosmetic and medical dermatology. She has helped thousands of patients achieve healthy, glowing skin.",
      consultationFee: 1200,
      clinicName: "SkinCare Clinic",
      clinicAddress: "Lazimpat, Kathmandu, Nepal",
      clinicPhone: "+977-1-5555555",
      rating: 4.6,
      totalReviews: 89,
    },
    {
      email: "dr.acharya@medibook.com",
      name: "Dr. Suresh Acharya",
      specialty: "Orthopedic Surgeon",
      qualifications: ["MBBS", "MS Orthopedics", "Fellowship in Joint Replacement"],
      experience: 20,
      bio: "Dr. Suresh Acharya is a highly experienced orthopedic surgeon specializing in joint replacement surgeries and sports injuries. He has performed over 2000 successful surgeries.",
      consultationFee: 2000,
      clinicName: "BoneHealth Clinic",
      clinicAddress: "Baneshwor, Kathmandu, Nepal",
      clinicPhone: "+977-1-6666666",
      rating: 4.9,
      totalReviews: 201,
    },
    {
      email: "dr.thapa@medibook.com",
      name: "Dr. Anita Thapa",
      specialty: "Pediatrician",
      qualifications: ["MBBS", "MD Pediatrics", "Fellowship in Neonatology"],
      experience: 12,
      bio: "Dr. Anita Thapa is a compassionate pediatrician with expertise in child healthcare and development. She is known for her gentle approach with children and clear communication with parents.",
      consultationFee: 1000,
      clinicName: "KidsFirst Clinic",
      clinicAddress: "Patan, Lalitpur, Nepal",
      clinicPhone: "+977-1-7777777",
      rating: 4.7,
      totalReviews: 156,
    },
    {
      email: "dr.rai@medibook.com",
      name: "Dr. Bibek Rai",
      specialty: "Neurologist",
      qualifications: ["MBBS", "DM Neurology", "Fellowship in Epilepsy"],
      experience: 10,
      bio: "Dr. Bibek Rai is an expert neurologist specializing in epilepsy management, stroke rehabilitation, and headache disorders. He uses the latest diagnostic techniques for accurate diagnosis.",
      consultationFee: 1800,
      clinicName: "BrainCare Institute",
      clinicAddress: "Maharajgunj, Kathmandu, Nepal",
      clinicPhone: "+977-1-8888888",
      rating: 4.5,
      totalReviews: 73,
    },
  ];

  const doctorPassword = await bcrypt.hash("doctor123", 12);

  for (const data of doctorData) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {},
      create: {
        email: data.email,
        name: data.name,
        password: doctorPassword,
        role: "DOCTOR",
        phone: data.clinicPhone,
      },
    });

    const doctor = await prisma.doctor.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        specialty: data.specialty,
        qualifications: data.qualifications,
        experience: data.experience,
        bio: data.bio,
        consultationFee: data.consultationFee,
        clinicName: data.clinicName,
        clinicAddress: data.clinicAddress,
        clinicPhone: data.clinicPhone,
        rating: data.rating,
        totalReviews: data.totalReviews,
        isActive: true,
      },
    });

    // Create schedules for each doctor (Mon-Fri)
    for (let day = 1; day <= 5; day++) {
      await prisma.schedule.upsert({
        where: {
          id: `${doctor.id}-${day}`,
        },
        update: {},
        create: {
          id: `${doctor.id}-${day}`,
          doctorId: doctor.id,
          dayOfWeek: day,
          startTime: "09:00",
          endTime: "17:00",
          slotDuration: 30,
          isActive: true,
        },
      });
    }

    console.log("✅ Doctor created:", data.name);
  }

  // Create sample patients
  const patientPassword = await bcrypt.hash("patient123", 12);
  const patientsData = [
    { email: "ram@example.com", name: "Ram Bahadur", phone: "+977-9801234567" },
    { email: "sita@example.com", name: "Sita Devi", phone: "+977-9807654321" },
    { email: "hari@example.com", name: "Hari Prasad", phone: "+977-9809876543" },
  ];

  for (const pData of patientsData) {
    const user = await prisma.user.upsert({
      where: { email: pData.email },
      update: {},
      create: {
        email: pData.email,
        name: pData.name,
        password: patientPassword,
        role: "PATIENT",
        phone: pData.phone,
      },
    });

    await prisma.patient.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        gender: "Male",
        bloodGroup: "B+",
        address: "Kathmandu, Nepal",
      },
    });

    console.log("✅ Patient created:", pData.name);
  }

  console.log("\n✨ Seeding complete!");
  console.log("\n📋 Login Credentials:");
  console.log("Admin: admin@medibook.com / admin123");
  console.log("Doctor: dr.sharma@medibook.com / doctor123");
  console.log("Patient: ram@example.com / patient123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
