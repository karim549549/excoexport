import { type NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/api-url";

/** Sends /api calls to the backend. Reads its address when the server runs, so one build fits any place. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Set the path instead of resolving it: "//other.host" resolved against API_URL would change the host.
  const target = new URL(API_URL);
  target.pathname = pathname.replace(/^\/api[/\\]*/, "/");
  target.search = search;
  return NextResponse.rewrite(target);
}

export const config = { matcher: "/api/:path*" };
