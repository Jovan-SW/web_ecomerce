"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Silakan masukkan alamat email akun Anda.");
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/auth/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });

      if (error) {
        console.warn("resetPasswordForEmail warn:", error.message);
      }

      // Pesan seragam agar tidak membocorkan apakah email terdaftar (anti-enumerasi)
      setSuccessMessage(
        "Jika email terdaftar, tautan untuk mengatur ulang kata sandi telah dikirim. Silakan periksa kotak masuk atau folder spam Anda."
      );
    } catch {
      setErrorMessage("Terjadi kesalahan sistem. Silakan coba kembali.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 bg-[#F8FAFC]">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E2E8F0] shadow-sm p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Lupa Kata Sandi?
          </h1>
          <p className="text-sm text-[#64748B]">
            Masukkan alamat email Anda dan kami akan mengirimkan tautan pemulihan kata sandi.
          </p>
        </div>

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Alamat Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#1474ED] focus:ring-2 focus:ring-[#1474ED]/15 transition-all bg-white"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            isLoading={isLoading}
          >
            Kirim Tautan Pemulihan
          </Button>
        </form>

        <div className="text-center text-xs text-[#64748B] pt-2 border-t border-[#F1F5F9]">
          <Link
            href="/auth/login"
            className="font-semibold text-[#1474ED] hover:underline"
          >
            ← Kembali ke Halaman Masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
