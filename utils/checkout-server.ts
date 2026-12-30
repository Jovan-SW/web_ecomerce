import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import {
  getAllowedPaymentMethod,
  validateAndPriceCheckoutItems,
  type AuthoritativeProductRecord,
  type PaymentMethodDefinition,
  type PricedCheckoutItem,
  type RequestedCheckoutItem,
} from "@/utils/checkout";

export type ResolvedCheckoutResult =
  | {
      ok: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
      user: User;
      method: PaymentMethodDefinition;
      fromCart: boolean;
      pricedItems: PricedCheckoutItem[];
      totalAmount: number;
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

/**
 * Shared server-side checkout verifier used by `/api/orders` and `/api/xendit/create-invoice`.
 * Enforces authentication, JSON object shape, payment method allowlist, DB-backed prices, and stock limits.
 */
export async function resolveAuthenticatedCheckout(
  req: Request
): Promise<ResolvedCheckoutResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      ok: false,
      status: 401,
      error: "Unauthorized. Silakan login terlebih dahulu.",
    };
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Format permintaan JSON tidak valid.",
    };
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      error: "Body permintaan harus berupa objek JSON.",
    };
  }

  const body = rawBody as {
    paymentMethodId?: unknown;
    fromCart?: unknown;
    items?: unknown;
  };

  const method = getAllowedPaymentMethod(
    typeof body.paymentMethodId === "string" ? body.paymentMethodId : null
  );
  if (!method) {
    return {
      ok: false,
      status: 400,
      error: "Metode pembayaran tidak valid.",
    };
  }

  const fromCart = Boolean(body.fromCart);
  let requestedItems: RequestedCheckoutItem[] = [];

  if (fromCart) {
    const { data: cartRows, error: cartErr } = await supabase
      .from("carts")
      .select("product_id, size, color, quantity")
      .eq("user_id", user.id);

    if (cartErr) {
      return {
        ok: false,
        status: 500,
        error: "Gagal membaca isi keranjang belanja.",
      };
    }

    requestedItems = (cartRows || []).map((row) => ({
      productId: row.product_id,
      size: row.size,
      color: row.color,
      quantity: row.quantity,
    }));
  } else if (Array.isArray(body.items)) {
    requestedItems = body.items as RequestedCheckoutItem[];
  }

  const uniqueProductIds = Array.from(
    new Set(
      requestedItems
        .map((i) => i?.productId)
        .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
    )
  );

  if (uniqueProductIds.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "Tidak ada produk yang dipilih untuk checkout.",
    };
  }

  const { data: dbProducts, error: productsError } = await supabase
    .from("products")
    .select(
      "id, name, price, images, category:categories(name), product_variants(id, size, color_name, color_hex, stock)"
    )
    .in("id", uniqueProductIds);

  if (productsError) {
    console.error("Checkout product verification error:", productsError.message);
    return {
      ok: false,
      status: 500,
      error: "Gagal memverifikasi katalog produk.",
    };
  }

  const productMap = new Map<string, AuthoritativeProductRecord>(
    ((dbProducts as unknown as AuthoritativeProductRecord[]) || []).map((p) => [
      p.id,
      p,
    ])
  );

  const pricing = validateAndPriceCheckoutItems(requestedItems, productMap);
  if (!pricing.ok) {
    return {
      ok: false,
      status: 400,
      error: pricing.error,
    };
  }

  return {
    ok: true,
    supabase,
    user,
    method,
    fromCart,
    pricedItems: pricing.pricedItems,
    totalAmount: pricing.totalAmount,
  };
}
