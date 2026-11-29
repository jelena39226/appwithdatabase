import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
 const code=request.nextUrl.searchParams.get("code");
 if(code) {const {error}=await (await createClient()).auth.exchangeCodeForSession(code);
 if(!error) return NextResponse.redirect(new URL(request.nextUrl.searchParams.get("next")==="reset"?"/nova-lozinka":"/novi-projekat",request.url),{headers:{"Cache-Control":"private, no-store"}});}
 return NextResponse.redirect(new URL("/prijava?error=auth",request.url));
}
