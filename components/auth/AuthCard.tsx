"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { resolveAuthRedirect } from "@/utils/security";
import { Button } from "@/components";

export interface AuthCardProps {
  initialMode?: "login" | "register";
}

export default function AuthCard({ initialMode = "login" }: AuthCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = resolveAuthRedirect(searchParams, "/");
  const urlError = searchParams.get("error");

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    urlError === "oauth_failed"
      ? "Gagal masuk dengan Google. Silakan coba lagi."
      : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const supabase = createClient();

  const switchMode = (newMode: "login" | "register") => {
    setMode(newMode);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleGoogleAuth = async () => {
    setIsGoogleLoading(true);
    setErrorMessage(null);
    try {
      const redirectUri = `${
        window.location.origin
      }/auth/callback?next=${encodeURIComponent(nextUrl)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUri,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) throw error;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungkan ke akun Google.";
      setErrorMessage(msg);
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setErrorMessage("Silakan isi semua kolom yang diperlukan.");
      return;
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        setErrorMessage("Silakan masukkan nama lengkap Anda.");
        return;
      }
      if (password.length < 6) {
        setErrorMessage("Kata sandi minimal 6 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Konfirmasi kata sandi tidak cocok.");
        return;
      }
    }

    setIsLoading(true);

    try {
      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          if (
            error.message.toLowerCase().includes("invalid login credentials") ||
            error.message.toLowerCase().includes("invalid credentials")
          ) {
            setErrorMessage(
              "Email atau kata sandi tidak cocok. Pastikan Anda sudah mendaftar terlebih dahulu."
            );
          } else if (error.message.toLowerCase().includes("email not confirmed")) {
            setErrorMessage(
              "Email Anda belum dikonfirmasi. Periksa kotak masuk email untuk memverifikasi akun."
            );
          } else {
            setErrorMessage(error.message || "Gagal masuk ke akun.");
          }
          setIsLoading(false);
          return;
        }

        if (data?.session) {
          setSuccessMessage("Berhasil masuk! Mengalihkan ke halaman...");
          setTimeout(() => {
            router.push(nextUrl);
            router.refresh();
          }, 700);
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (error) {
          if (error.message.toLowerCase().includes("already registered")) {
            setErrorMessage(
              "Email ini sudah terdaftar. Silakan beralih ke tab 'Masuk' untuk login."
            );
          } else {
            setErrorMessage(error.message || "Pendaftaran gagal. Silakan coba lagi.");
          }
          setIsLoading(false);
          return;
        }

        if (data?.session) {
          setSuccessMessage("Pendaftaran akun berhasil! Mengalihkan...");
          setTimeout(() => {
            router.push(nextUrl);
            router.refresh();
          }, 900);
        } else {
          setSuccessMessage(
            "Pendaftaran berhasil! Tautan verifikasi telah dikirim ke email Anda. Periksa kotak masuk atau folder spam."
          );
          setIsLoading(false);
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan pada sistem. Silakan coba lagi.";
      setErrorMessage(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-white shadow-[0_20px_50px_-15px_rgba(11,37,69,0.1)] border border-[#E2E8F0] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* ========================================================
            LEFT COLUMN (DESKTOP): ARCHITECTURAL BRAND SHOWCASE
           ======================================================== */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-gradient-to-br from-[#071324] via-[#0B2545] to-[#123A70] text-white p-10 flex-col justify-between overflow-hidden">
          {/* Subtle architectural top light sheen */}
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(20,116,237,0.28),transparent_55%)] pointer-events-none"
            aria-hidden="true"
          />

          {/* Top Brand Header */}
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                <span className="font-extrabold text-lg tracking-wider text-white">
                  J
                </span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-extrabold text-lg tracking-[0.22em] text-white">
                  JOVIQUE
                </span>
                <span className="text-[9px] tracking-[0.3em] text-[#93C5FD] uppercase font-bold mt-1">
                  Official Store
                </span>
              </div>
            </Link>

            <div className="mt-12 space-y-3.5">
              <div className="w-10 h-[2px] bg-[#60A5FA]" aria-hidden="true" />
              <h2 className="text-2xl xl:text-[28px] font-bold tracking-[-0.02em] text-white leading-[1.2]">
                {mode === "login"
                  ? "Akses Koleksi Busana & Privilese Member Jovique."
                  : "Bergabung dengan Jovique & Nikmati Layanan Personal."}
              </h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                {mode === "login"
                  ? "Masuk untuk memantau pesanan, mengelola wishlist favorit, dan menikmati pengalaman belanja yang lebih cepat."
                  : "Daftar sekarang untuk menyimpan koleksi impian, melacak pengiriman, dan menikmati bebas ongkir se-Indonesia."}
              </p>
            </div>
          </div>

          {/* Middle: Key Guarantees */}
          <div className="relative z-10 my-8 space-y-3">
            <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.06] border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-[#1474ED]/25 text-[#93C5FD] flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                </svg>
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-white">100% Produk Original</p>
                <p className="text-[#CBD5E1] leading-relaxed">
                  Koleksi autentik langsung dari rumah mode resmi Jovique.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.06] border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-[#1474ED]/25 text-[#93C5FD] flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-white">Privasi &amp; Transaksi Aman</p>
                <p className="text-[#CBD5E1] leading-relaxed">
                  Keamanan sesi dan data terenkripsi dengan standar modern.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Summary */}
          <div className="relative z-10 pt-4 border-t border-white/12 flex items-center justify-between text-xs text-[#CBD5E1]">
            <span>Jovique Official Store</span>
            <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
              <svg className="w-3.5 h-3.5 text-[#60A5FA]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z" clipRule="evenodd" />
              </svg>
              4.9 / 5.0
            </span>
          </div>
        </div>

        {/* ========================================================
            RIGHT COLUMN: AUTH FORM
           ======================================================== */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
          {/* Mobile Brand Mark */}
          <div className="lg:hidden flex items-center justify-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0B2545] text-white flex items-center justify-center font-extrabold text-base">
                J
              </div>
              <span className="font-extrabold text-lg tracking-[0.2em] text-[#0B2545]">
                JOVIQUE
              </span>
            </Link>
          </div>

          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Pilih mode autentikasi"
            className="w-full bg-[#F1F5F9] p-1 rounded-xl flex items-center mb-7 border border-[#E2E8F0]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => switchMode("login")}
              className={`flex-1 h-10 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                mode === "login"
                  ? "bg-white text-[#0B2545] shadow-[0_1px_3px_rgba(11,19,36,0.08)]"
                  : "text-[#64748B] hover:text-[#0B1324]"
              }`}
            >
              Masuk ke Akun
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => switchMode("register")}
              className={`flex-1 h-10 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                mode === "register"
                  ? "bg-white text-[#0B2545] shadow-[0_1px_3px_rgba(11,19,36,0.08)]"
                  : "text-[#64748B] hover:text-[#0B1324]"
              }`}
            >
              Daftar Akun Baru
            </button>
          </div>

          {/* Form Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-[26px] font-bold text-[#0B1324] tracking-[-0.02em]">
              {mode === "login" ? "Masuk ke Akun Anda" : "Buat Akun Member Baru"}
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              {mode === "login"
                ? "Masukkan email dan kata sandi yang sudah terdaftar."
                : "Lengkapi data di bawah ini untuk memulai pengalaman bersama Jovique."}
            </p>
          </div>

          {/* Success Alert */}
          {successMessage && (
            <div
              role="status"
              className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-start gap-3 animate-fade-in"
            >
              <svg className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <div>
                <p className="font-semibold">Berhasil</p>
                <p className="mt-0.5 text-emerald-800">{successMessage}</p>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex items-start gap-3 animate-fade-in"
            >
              <svg className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
              <div className="flex-1">
                <p className="font-semibold">Perhatian</p>
                <p className="mt-0.5 text-rose-800">{errorMessage}</p>
                {mode === "login" && errorMessage.includes("mendaftar") && (
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="mt-2 text-xs font-bold text-[#1474ED] hover:underline cursor-pointer"
                  >
                    Daftar Akun Baru Sekarang →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold text-[#0B1324] mb-1.5"
                >
                  Nama Lengkap
                </label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748B] group-focus-within:text-[#1474ED] transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  <input
                    id="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="w-full h-12 pl-10 pr-4 rounded-xl border border-[#CBD5E1] text-sm text-[#0B1324] placeholder-[#64748B] focus:outline-none focus:border-[#1474ED] focus:ring-3 focus:ring-[#1474ED]/12 transition-all bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[#0B1324] mb-1.5"
              >
                Alamat Email
              </label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748B] group-focus-within:text-[#1474ED] transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-[#CBD5E1] text-sm text-[#0B1324] placeholder-[#64748B] focus:outline-none focus:border-[#1474ED] focus:ring-3 focus:ring-[#1474ED]/12 transition-all bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#0B1324]"
                >
                  Kata Sandi
                </label>
                {mode === "login" && (
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-medium text-[#1474ED] hover:underline"
                  >
                    Lupa kata sandi?
                  </Link>
                )}
              </div>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748B] group-focus-within:text-[#1474ED] transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full h-12 pl-10 pr-12 rounded-xl border border-[#CBD5E1] text-sm text-[#0B1324] placeholder-[#64748B] focus:outline-none focus:border-[#1474ED] focus:ring-3 focus:ring-[#1474ED]/12 transition-all bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-[#64748B] hover:text-[#0B1324] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-semibold text-[#0B1324] mb-1.5"
                >
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748B] group-focus-within:text-[#1474ED] transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </span>
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full h-12 pl-10 pr-12 rounded-xl border border-[#CBD5E1] text-sm text-[#0B1324] placeholder-[#64748B] focus:outline-none focus:border-[#1474ED] focus:ring-3 focus:ring-[#1474ED]/12 transition-all bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Sembunyikan konfirmasi kata sandi"
                        : "Tampilkan konfirmasi kata sandi"
                    }
                    className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-[#64748B] hover:text-[#0B1324] transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>

                {password && confirmPassword && (
                  <p
                    className={`mt-1.5 text-xs font-medium flex items-center gap-1.5 ${
                      password === confirmPassword
                        ? "text-emerald-700"
                        : "text-rose-600"
                    }`}
                  >
                    {password === confirmPassword ? (
                      <>
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Kata sandi cocok</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        <span>Kata sandi belum sama</span>
                      </>
                    )}
                  </p>
                )}
              </div>
            )}

            {mode === "login" && (
              <div className="flex items-center gap-2.5 pt-1">
                <input
                  id="rememberMe"
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#1474ED] accent-[#1474ED] cursor-pointer"
                />
                <label
                  htmlFor="rememberMe"
                  className="text-xs text-[#475569] select-none cursor-pointer"
                >
                  Ingat sesi saya di perangkat ini
                </label>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
              >
                {mode === "login" ? "Masuk ke Akun" : "Daftar Sekarang"}
              </Button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="border-t border-[#E2E8F0] w-full" />
            <span className="bg-white px-3.5 text-xs text-[#64748B] absolute">
              atau lanjutkan dengan
            </span>
          </div>

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={isGoogleLoading || isLoading}
            className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] hover:border-[#0B2545] bg-white hover:bg-[#F8FAFC] text-[#0B1324] font-semibold text-sm flex items-center justify-center gap-3 transition-colors duration-200 active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGoogleLoading ? (
              <svg
                className="animate-spin w-5 h-5 text-[#1474ED]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3.5" />
                <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            )}
            <span>
              {isGoogleLoading
                ? "Menghubungkan ke Google..."
                : mode === "login"
                ? "Masuk dengan Google"
                : "Daftar dengan Google"}
            </span>
          </button>

          {/* Footer Switcher */}
          <div className="mt-6 text-center text-xs text-[#475569] space-y-2.5">
            <p>
              {mode === "login" ? (
                <>
                  Belum memiliki akun?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="font-semibold text-[#1474ED] hover:underline cursor-pointer"
                  >
                    Daftar Akun Baru
                  </button>
                </>
              ) : (
                <>
                  Sudah memiliki akun?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="font-semibold text-[#1474ED] hover:underline cursor-pointer"
                  >
                    Masuk ke Akun
                  </button>
                </>
              )}
            </p>

            <p className="text-[11px] text-[#64748B] leading-relaxed">
              Dengan melanjutkan, Anda menyetujui ketentuan layanan dan kebijakan privasi{" "}
              <Link href="/#faq" className="underline hover:text-[#0B2545]">
                Jovique Official Store
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
