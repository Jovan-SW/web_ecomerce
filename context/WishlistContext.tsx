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
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 pointer-events-none max-w-sm w-full px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-xl border text-sm backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-3
              ${
                toast.type === "success"
                  ? "bg-[#0F172A]/95 text-white border-white/10"
                  : toast.type === "error"
                  ? "bg-red-950/95 text-white border-red-800/40"
                  : "bg-[#1E293B]/95 text-white border-slate-700/40"
              }
            `}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.type === "success" && (
                <span className="w-5 h-5 rounded-full bg-[#1474ed] flex items-center justify-center text-xs shrink-0">
                  ♥
                </span>
              )}
              {toast.type === "info" && (
                <span className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-xs shrink-0 text-slate-300">
                  ℹ
                </span>
              )}
              {toast.type === "error" && (
                <span className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center text-xs shrink-0">
                  ✕
                </span>
              )}
              <span className="text-xs sm:text-sm font-medium leading-tight">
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
