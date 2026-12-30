import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { resolveAuthRedirect } from "@/utils/security";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const safeNext = resolveAuthRedirect(searchParams, "/");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, origin));
    }
  }

  // Jika kode gagal atau tidak ditemukan, arahkan kembali ke halaman login dengan parameter error
  return NextResponse.redirect(new URL("/auth/login?error=oauth_failed", origin));
}
