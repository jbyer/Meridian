import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { publishableKey, supabaseUrl } from "@/lib/supabase/env";

// Pages that need an account. Everything else (browsing, search, details) is public.
const PROTECTED = ["/targets/new"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = supabaseUrl();
  const key = publishableKey();
  const isProtected = PROTECTED.includes(request.nextUrl.pathname);
  if (!url || !key) return response;

  let signedIn = false;
  try {
    // Keeps the session cookie fresh on every request.
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    signedIn = data.user != null;
  } catch {
    // Auth unreachable: public pages still load; protected ones send people to log in.
  }

  if (isProtected && !signedIn) {
    const login = new URL("/login", request.url);
    login.searchParams.set("redirect", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|bpc-mark.png|robots.txt).*)"],
};
