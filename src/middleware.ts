import { NextRequest, NextResponse } from "next/server";

const LEGACY_STREAMIX_PREFIXES = [
  "/movies",
  "/tv",
  "/anime",
  "/networks",
  "/live",
  "/discover",
  "/library",
  "/movie",
  "/person",
  "/watch",
];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host") || "";

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/local-streamer") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const hostname = host.split(":")[0].toLowerCase();
  if (hostname.startsWith("streamix.")) {
    if (!pathname.startsWith("/streamix")) {
      const url = request.nextUrl.clone();
      url.pathname = pathname === "/" ? "/streamix" : `/streamix${pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  if (hostname.startsWith("koma.")) {
    if (!pathname.startsWith("/koma")) {
      const url = request.nextUrl.clone();
      url.pathname = pathname === "/" ? "/koma" : `/koma${pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  const isLegacyStreamix = LEGACY_STREAMIX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isLegacyStreamix) {
    const url = request.nextUrl.clone();
    url.pathname = `/streamix${pathname}`;
    url.search = search;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
