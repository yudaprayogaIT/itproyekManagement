import { NextResponse, type NextRequest } from "next/server";

// Pass the requested workspace path to the server layout for preview login redirects.
// Authentication and authorization remain enforced by the server components.
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-itpm-request-path", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = { matcher: ["/requests/:path*", "/it/requests/:path*", "/it/backlog/:path*", "/applications/:path*"] };
