import { Metadata } from "next";
import { Suspense } from "react";
import WishlistClient from "./WishlistClient";
import { ProductGridSkeleton } from "@/components";

export const metadata: Metadata = {
  title: "Wishlist Koleksi Saya | Jovique Official Store",
  description:
    "Lihat dan kelola koleksi busana serta aksesori Jovique favorit yang Anda simpan. Nikmati kemudahan berbelanja langsung dari toko resmi Jovique.",
};

export default function WishlistPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-80px)] bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-10">
          <div className="max-w-[1600px] mx-auto">
            <ProductGridSkeleton count={5} showHeader={true} />
          </div>
        </div>
      }
    >
      <WishlistClient />
    </Suspense>
  );
}
