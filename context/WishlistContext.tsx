"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { ProductWithDetails, WishlistWithProduct } from "@/types/database";
import {
  getUserWishlist,
  addToWishlist,
  removeFromWishlist as removeWishlistFromDb,
} from "@/services/wishlist";

interface ToastState {
  id: number;
  message: string;
  type: "success" | "info" | "error";
  actionLabel?: string;
  actionHref?: string;
}

interface WishlistContextType {
  wishlistIds: string[];
  wishlistItems: WishlistWithProduct[];
  wishlistCount: number;
  isLoading: boolean;
  user: User | null;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (
    productId: string,
    product?: ProductWithDetails
  ) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistWithProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastState[]>([]);
  const toastCountRef = useRef(0);
  // Guard isolasi antar-user & cegah race condition saat ganti akun / logout
  const loadRequestIdRef = useRef(0);
  const activeUserIdRef = useRef<string | null>(null);
  const pendingToggleIdsRef = useRef<Set<string>>(new Set());

  const showToast = useCallback(
    (
      message: string,
      type: "success" | "info" | "error" = "success",
      actionLabel?: string,
      actionHref?: string
    ) => {
      const id = ++toastCountRef.current;
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, message, type, actionLabel, actionHref },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  // Muat data wishlist milik user aktif (1 query tunggal agar count & items selalu sinkron)
  const loadWishlistData = useCallback(async (currentUserId: string) => {
    const reqId = ++loadRequestIdRef.current;
    setIsLoading(true);
    try {
      const items = await getUserWishlist(currentUserId);
      // Abaikan hasil jika user sudah logout atau berganti ke akun lain
      if (
        reqId !== loadRequestIdRef.current ||
        activeUserIdRef.current !== currentUserId
      ) {
        return;
      }
      setWishlistItems(items);
      setWishlistIds(items.map((item) => item.product_id));
    } catch (err) {
      console.error("Gagal memuat wishlist dari Supabase:", err);
    } finally {
      if (reqId === loadRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // Monitor status autentikasi Supabase dengan isolasi state ketat antar user
  useEffect(() => {
    const supabase = createClient();

    const syncAuthUser = (currentUser: User | null) => {
      const prevUserId = activeUserIdRef.current;
      const nextUserId = currentUser?.id ?? null;
      activeUserIdRef.current = nextUserId;
      setUser(currentUser);

      if (!nextUserId) {
        // Batalkan semua request in-flight milik user sebelumnya
        loadRequestIdRef.current++;
        pendingToggleIdsRef.current.clear();
        setWishlistIds([]);
        setWishlistItems([]);
        setIsLoading(false);
        return;
      }

      // Jika berganti dari user lain, kosongkan data user sebelumnya seketika
      if (prevUserId && prevUserId !== nextUserId) {
        pendingToggleIdsRef.current.clear();
        setWishlistIds([]);
        setWishlistItems([]);
      }

      loadWishlistData(nextUserId);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncAuthUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadWishlistData]);

  const isWishlisted = useCallback(
    (productId: string): boolean => {
      return wishlistIds.includes(productId);
    },
    [wishlistIds]
  );

  // Toggle wishlist (tambah atau hapus) dengan verifikasi login & anti-double-click
  const toggleWishlist = useCallback(
    async (
      productId: string,
      product?: ProductWithDetails
    ): Promise<boolean> => {
      if (!user) {
        showToast(
          "Silakan masuk ke akun Anda untuk menyimpan koleksi ke wishlist",
          "info",
          "Masuk Sekarang",
          `/auth/login?redirect=${encodeURIComponent(pathname || "/products")}`
        );

        router.push(
          `/auth/login?redirect=${encodeURIComponent(pathname || "/products")}`
        );

        return false;
      }

      // Cegah klik ganda bersamaan untuk produk yang sama
      if (pendingToggleIdsRef.current.has(productId)) {
        return wishlistIds.includes(productId);
      }

      const targetUserId = user.id;
      const alreadyWishlisted = wishlistIds.includes(productId);
      const prevIds = [...wishlistIds];
      const prevItems = [...wishlistItems];

      pendingToggleIdsRef.current.add(productId);

      try {
        if (alreadyWishlisted) {
          // Optimistic remove
          setWishlistIds((prev) => prev.filter((id) => id !== productId));
          setWishlistItems((prev) =>
            prev.filter((item) => item.product_id !== productId)
          );

          await removeWishlistFromDb(targetUserId, productId);

          if (activeUserIdRef.current === targetUserId) {
            showToast("Dihapus dari Wishlist", "info");
          }
          return false;
        } else {
          // Optimistic add
          setWishlistIds((prev) =>
            prev.includes(productId) ? prev : [...prev, productId]
          );
          if (product) {
            const optimisticWishlistItem: WishlistWithProduct = {
              id: `temp-${Date.now()}`,
              user_id: targetUserId,
              product_id: productId,
              created_at: new Date().toISOString(),
              product,
            };
            setWishlistItems((prev) => [
              optimisticWishlistItem,
              ...prev.filter((i) => i.product_id !== productId),
            ]);
          }

          const inserted = await addToWishlist(targetUserId, productId);

          if (activeUserIdRef.current !== targetUserId) {
            return false;
          }

          if (inserted && product) {
            setWishlistItems((prev) =>
              prev.map((item) =>
                item.product_id === productId ? { ...item, id: inserted.id } : item
              )
            );
          } else {
            // Sinkronkan penuh jika `product` tidak disediakan atau row sudah ada
            await loadWishlistData(targetUserId);
          }

          showToast(
            "Koleksi berhasil disimpan ke Wishlist",
            "success",
            "Lihat Wishlist",
            "/wishlist"
          );
          return true;
        }
      } catch (err) {
        console.error("Gagal memperbarui wishlist di Supabase:", err);
        // Rollback penuh BOTH wishlistIds & wishlistItems jika masih user yang sama
        if (activeUserIdRef.current === targetUserId) {
          setWishlistIds(prevIds);
          setWishlistItems(prevItems);
          showToast(
            alreadyWishlisted
              ? "Gagal menghapus dari wishlist. Silakan coba lagi."
              : "Gagal menyimpan ke wishlist. Silakan coba lagi.",
            "error"
          );
        }
        return alreadyWishlisted;
      } finally {
        pendingToggleIdsRef.current.delete(productId);
      }
    },
    [user, wishlistIds, wishlistItems, pathname, router, showToast, loadWishlistData]
  );

  // Hapus produk dari wishlist
  const removeFromWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!user) return false;
      if (pendingToggleIdsRef.current.has(productId)) return false;

      const targetUserId = user.id;
      const prevIds = [...wishlistIds];
      const prevItems = [...wishlistItems];

      pendingToggleIdsRef.current.add(productId);

      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      setWishlistItems((prev) =>
        prev.filter((item) => item.product_id !== productId)
      );

      try {
        await removeWishlistFromDb(targetUserId, productId);
        if (activeUserIdRef.current === targetUserId) {
          showToast("Produk dihapus dari wishlist", "info");
        }
        return true;
      } catch (err) {
        console.error("Gagal menghapus wishlist:", err);
        if (activeUserIdRef.current === targetUserId) {
          setWishlistIds(prevIds);
          setWishlistItems(prevItems);
          showToast("Gagal menghapus produk. Silakan coba lagi.", "error");
        }
        return false;
      } finally {
        pendingToggleIdsRef.current.delete(productId);
      }
    },
    [user, wishlistIds, wishlistItems, showToast]
  );

  const refreshWishlist = useCallback(async () => {
    if (user) {
      await loadWishlistData(user.id);
    }
  }, [user, loadWishlistData]);

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistItems,
        wishlistCount: wishlistIds.length,
        isLoading,
        user,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist,
      }}
    >
      {children}

      {/* ========================================================
          FLOATING TOAST NOTIFICATION CONTAINER
         ======================================================== */}
      <div
        aria-live="polite"
        className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 flex flex-col gap-2.5 pointer-events-none sm:max-w-sm sm:w-full"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl shadow-[0_16px_36px_-8px_rgba(7,19,36,0.35)] border text-sm backdrop-blur-md animate-toast-in ${
              toast.type === "success"
                ? "bg-[#0B1324]/95 text-white border-white/12"
                : toast.type === "error"
                ? "bg-[#4C0519]/95 text-white border-rose-500/30"
                : "bg-[#0B2545]/95 text-white border-white/12"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.type === "success" && (
                <span className="w-6 h-6 rounded-lg bg-[#1474ED]/25 text-[#93C5FD] flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </span>
              )}
              {toast.type === "info" && (
                <span className="w-6 h-6 rounded-lg bg-white/10 text-slate-200 flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                  </svg>
                </span>
              )}
              {toast.type === "error" && (
                <span className="w-6 h-6 rounded-lg bg-rose-500/25 text-rose-300 flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
              )}
              <span className="text-xs sm:text-[13px] font-medium leading-snug">
                {toast.message}
              </span>
            </div>

            {toast.actionLabel && toast.actionHref && (
              <Link
                href={toast.actionHref}
                className="shrink-0 text-xs font-semibold text-[#60A5FA] hover:text-white underline underline-offset-2 ml-2 transition-colors cursor-pointer"
              >
                {toast.actionLabel}
              </Link>
            )}
          </div>
        ))}
      </div>
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist harus digunakan di dalam WishlistProvider");
  }
  return context;
}
