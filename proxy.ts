import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({request});
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: { getAll: () => request.cookies.getAll(), setAll(items) {
      items.forEach(({name,value}) => request.cookies.set(name,value));
      response = NextResponse.next({request});
      items.forEach(({name,value,options}) => response.cookies.set(name,value,options));
    }}
  });
  const {data:{user}} = await supabase.auth.getUser();
  const path=request.nextUrl.pathname;
  if (!user && path !== "/prijava" && path !== "/auth/callback" && path !== "/") {
    const url=request.nextUrl.clone(); url.pathname="/prijava"; url.search=""; if(path==="/novi-projekat" && request.nextUrl.searchParams.has("invite")) url.searchParams.set("invite",request.nextUrl.searchParams.get("invite")!);
    const redirect=NextResponse.redirect(url);
    response.cookies.getAll().forEach(c=>redirect.cookies.set(c));
    redirect.headers.set("Cache-Control","private, no-store");
    return redirect;
  }
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config={matcher:["/prijava","/novi-projekat","/profil","/board/:path*","/backlog/:path*","/doprinos/:path*","/retrospektiva/:path*","/podesavanja/:path*"]};
