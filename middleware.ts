import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // Ambil path URL yang sedang dicoba untuk diakses
    const path = req.nextUrl.pathname;
    
    // Ambil informasi role dari token sesi saat ini
    const role = req.nextauth.token?.role;

    // PROTEKSI RBAC: Cegah non-ADMIN masuk ke halaman Categories
    if (
      (path.startsWith("/categories") || path.startsWith("/reports") || path.startsWith("/suppliers")) 
      && role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Syarat dasar: User harus punya token (harus login) untuk melewati middleware
      authorized: ({ token }) => !!token,
    },
    pages: {
      // Jika user belum login, arahkan ke halaman login
      signIn: "/login",
    },
  }
);

// Tentukan rute mana saja yang harus dijaga oleh satpam middleware ini
export const config = {
  // Melindungi semua rute di dalam aplikasi, KECUALI halaman login dan file sistem statis
  matcher: ["/((?!login|api|_next/static|_next/image|favicon.ico).*)"],
};