import { createClient } from "@/utils/supabase/client";
import type { OrderWithItems } from "@/types/database";
import type { RequestedCheckoutItem } from "@/utils/checkout";

const getClient = () => createClient();

export interface SubmitServerOrderInput {
  userId: string;
  paymentMethodId: string;
  fromCart: boolean;
  items?: RequestedCheckoutItem[];
}

/**
 * Membuat pesanan melalui server API (/api/orders) agar harga, stok, dan total
 * dihitung secara otoritatif di server (mencegah manipulasi harga dari client).
 */
export async function submitServerOrder(
  input: SubmitServerOrderInput
): Promise<OrderWithItems> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      paymentMethodId: input.paymentMethodId,
      fromCart: input.fromCart,
      items: input.fromCart ? undefined : input.items,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || !payload?.order) {
    throw new Error(
      typeof payload?.error === "string"
        ? payload.error
        : "Gagal memproses pesanan di server. Silakan coba kembali."
    );
  }

  return payload.order as OrderWithItems;
}

/**
 * Mengambil daftar seluruh riwayat pesanan milik pengguna langsung dari Supabase
 * (tanpa menggabungkan data localStorage yang rentan spoofing).
 */
export async function getUserOrders(userId: string): Promise<OrderWithItems[]> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error getUserOrders dari Supabase:", error.message);
    throw new Error("Gagal memuat riwayat pesanan dari database.");
  }

  return (data as unknown as OrderWithItems[]) || [];
}

/**
 * Mengambil satu pesanan spesifik berdasarkan ID milik pengguna.
 */
export async function getOrderById(
  orderId: string,
  userId: string
): Promise<OrderWithItems | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as unknown as OrderWithItems;
}
