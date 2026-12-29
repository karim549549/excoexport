import { type NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/api-url";

/** Sends /api calls to the backend. Reads its address when the server runs, so one build fits any place. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  return NextResponse.rewrite(new URL(pathname.replace(/^\/api/, "") + search, API_URL));
}

export const config = { matcher: "/api/:path*" };
