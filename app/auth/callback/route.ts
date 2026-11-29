import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
  const code=request.nextUrl.searchParams.get("code");
  if(code) {
    const supabase=await createClient();
    const {error}=await supabase.auth.exchangeCodeForSession(code);
    if(!error) return NextResponse.redirect(new URL("/novi-projekat",request.url),{headers:{"Cache-Control":"private, no-store"}});
  }
  return NextResponse.redirect(new URL("/prijava?error=auth",request.url));
}
