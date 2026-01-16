import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAdmin = (token as any)?.role === "ADMIN";
    const isUser = (token as any)?.role === "USER";

    // Защита админ-роутов
    if (req.nextUrl.pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Защита пользовательских роутов
    if (
      (req.nextUrl.pathname.startsWith("/course") ||
        req.nextUrl.pathname.startsWith("/test") ||
        req.nextUrl.pathname.startsWith("/result") ||
        req.nextUrl.pathname.startsWith("/certificates")) &&
      !isUser &&
      !isAdmin
    ) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/course/:path*", "/test/:path*", "/result/:path*", "/certificates/:path*"],
};
