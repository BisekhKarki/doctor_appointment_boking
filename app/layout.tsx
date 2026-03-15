import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import AuthProvider from "@/components/providers/auth-provider";


export const metadata: Metadata = {
  title: {
    default: "MediBook - Online Doctor Appointment Booking",
    template: "%s | MediBook",
  },
  description:
    "Book appointments with top doctors online. Easy scheduling, automated confirmations, and reminder notifications.",
  keywords: ["doctor", "appointment", "booking", "healthcare", "medical"],
  authors: [{ name: "MediBook" }],
  icons: {
    icon:"/icons/Stethoscope.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
