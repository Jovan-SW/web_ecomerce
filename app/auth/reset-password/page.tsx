"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password.length < 6) {
      setErrorMessage("Kata sandi baru minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setErrorMessage(
          "Gagal memperbarui kata sandi. Pastikan tautan pemulihan masih berlaku."
        );
        return;
      }

      setSuccessMessage("Kata sandi berhasil diperbarui! Mengalihkan ke profil...");
      setTimeout(() => {
        router.push("/profile");
        router.refresh();
      }, 1000);
    } catch {
      setErrorMessage("Terjadi kesalahan sistem. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 bg-[#F8FAFC]">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E2E8F0] shadow-sm p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Atur Ulang Kata Sandi
          </h1>
          <p className="text-sm text-[#64748B]">
            Masukkan kata sandi baru untuk mengamankan akun Jovique Anda.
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

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Kata Sandi Baru
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#1474ED] focus:ring-2 focus:ring-[#1474ED]/15 transition-all bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirm-new-password"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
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
            Simpan Kata Sandi Baru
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
