// middleware.ts
import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const url = new URL(req.url);
  const pathname = url.pathname;

  // Get session from JWT (Edge-compatible)
  const session = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
     cookieName: process.env.NODE_ENV === "production"
      ? "__Secure-authjs.session-token"
      : "authjs.session-token",
  });

  const role = session?.role as string | undefined;

  // Public routes
  const publicRoutes = ["/", "/doctors", "/about", "/auth/signin", "/auth/signup"];
  if (publicRoutes.includes(pathname) || pathname.startsWith("/doctors/")) {
    return NextResponse.next();
  }

  // Booking requires auth
  if (pathname.startsWith("/booking") && !session) {
    return NextResponse.redirect(new URL("/auth/signin?callbackUrl=" + pathname, req.url));
  }

  // Admin routes
  if (pathname.startsWith("/admin")) {
    if (!session) return NextResponse.redirect(new URL("/auth/signin", req.url));
    if (role !== "ADMIN") return NextResponse.redirect(new URL("/", req.url));
  }

  // Doctor routes
  if (pathname.startsWith("/doctor")) {
    if (!session) return NextResponse.redirect(new URL("/auth/signin", req.url));
    if (role !== "DOCTOR" && role !== "ADMIN")
      return NextResponse.redirect(new URL("/", req.url));
  }

  // Patient routes
  if (pathname.startsWith("/patient")) {
    if (!session) return NextResponse.redirect(new URL("/auth/signin", req.url));
    if (role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
    if (role === "DOCTOR") return NextResponse.redirect(new URL("/doctor", req.url));
  }

  // Redirect logged-in users from auth pages
  if (session && (pathname === "/auth/signin" || pathname === "/auth/signup")) {
    if (role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
    if (role === "DOCTOR") return NextResponse.redirect(new URL("/doctor", req.url));
    return NextResponse.redirect(new URL("/patient", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};