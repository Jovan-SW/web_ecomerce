import { Metadata } from "next";
import { Suspense } from "react";
import { ProfileClient } from "@/components";

export const metadata: Metadata = {
  title: "Profil Akun Saya | Jovique Official Store",
  description:
    "Kelola data akun member, pantau keranjang belanja, wishlist koleksi impian, dan riwayat pesanan resmi Anda di Jovique.",
};

export default function ProfilePage() {
  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#F8FAFC]">
      <Suspense
        fallback={
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-shimmer">
            <div className="h-52 rounded-2xl bg-white border border-[#E2E8F0]" />
            <div className="h-11 w-80 max-w-full rounded-xl bg-[#E2E8F0]" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-64 rounded-2xl bg-white border border-[#E2E8F0]" />
              <div className="h-64 rounded-2xl bg-white border border-[#E2E8F0]" />
            </div>
          </div>
        }
      >
        <ProfileClient />
      </Suspense>
    </main>
  );
}
