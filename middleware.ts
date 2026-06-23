import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const parts = host.split(".");

  // Detecta subdomínio (ex: arteiras.zapy.click → "arteiras")
  if (parts.length > 2) {
    const sub = parts[0];
    if (sub !== "www" && sub !== "admin") {
      // Injeta o slug como header para as rotas de API e páginas
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set("x-store-slug", sub);

      return NextResponse.next({
        request: { headers: requestHeaders },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Aplica em todas as rotas exceto arquivos estáticos
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons).*)",
  ],
};