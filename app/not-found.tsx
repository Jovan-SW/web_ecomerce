import Link from "next/link";
import { Button } from "@/components";

export default function NotFound() {
  return (
    <main className="min-h-[calc(100vh-140px)] bg-[#F8FAFC] flex items-center justify-center px-4 py-16 sm:py-24">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] p-8 sm:p-12 text-center shadow-[0_8px_24px_-8px_rgba(11,37,69,0.08)] space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] flex items-center justify-center mx-auto">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-7 h-7"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.35-4.35" />
            <path d="M8.5 11h5" />
          </svg>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold tracking-widest text-[#1474ED] uppercase">
            Error 404
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-tight">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Halaman atau koleksi yang Anda cari mungkin telah dipindahkan atau sudah tidak tersedia di katalog Jovique.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/products" className="w-full sm:w-auto">
            <Button variant="primary" size="md" fullWidth>
              Jelajahi Koleksi
            </Button>
          </Link>
          <Link href="/" className="w-full sm:w-auto">
            <Button variant="outline" size="md" fullWidth>
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
