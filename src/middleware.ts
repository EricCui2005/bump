import { auth } from "@/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/auth")) return;

  const isSignIn = pathname === "/signin";
  if (!req.auth && !isSignIn) {
    return Response.redirect(new URL("/signin", req.url));
  }
  if (req.auth && isSignIn) {
    return Response.redirect(new URL("/", req.url));
  }
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
