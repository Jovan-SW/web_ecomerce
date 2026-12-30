import { findMatchingVariant } from "./cart.ts";

export const MAX_ITEM_QUANTITY = 99;
const MAX_VARIANT_LABEL_LENGTH = 64;

export interface PaymentMethodDefinition {
  id: string;
  category: "ewallet" | "va" | "qris";
  name: string;
  providerName: string;
  shortDesc: string;
  badge?: string;
  colorHex: string;
  accountPrefix?: string;
}

export const PAYMENT_METHODS: PaymentMethodDefinition[] = [
  // Virtual Account
  {
    id: "va_bca",
    category: "va",
    name: "BCA Virtual Account",
    providerName: "Bank Central Asia",
    shortDesc: "Bayar instan melalui BCA Mobile, KlikBCA, atau ATM BCA",
    badge: "Paling Populer",
    colorHex: "#005CAB",
    accountPrefix: "80777",
  },
  {
    id: "va_mandiri",
    category: "va",
    name: "Mandiri Virtual Account",
    providerName: "Bank Mandiri",
    shortDesc: "Bayar via Livin by Mandiri atau ATM Mandiri",
    colorHex: "#003876",
    accountPrefix: "88708",
  },
  {
    id: "va_bni",
    category: "va",
    name: "BNI Virtual Account",
    providerName: "Bank Negara Indonesia",
    shortDesc: "Bayar via BNI Mobile Banking atau ATM BNI",
    colorHex: "#F15A24",
    accountPrefix: "988",
  },
  {
    id: "va_bri",
    category: "va",
    name: "BRI Virtual Account (BRIVA)",
    providerName: "Bank Rakyat Indonesia",
    shortDesc: "Bayar via aplikasi BRImo atau ATM BRI",
    colorHex: "#00529C",
    accountPrefix: "12800",
  },
  {
    id: "va_permata",
    category: "va",
    name: "Permata Virtual Account",
    providerName: "PermataBank",
    shortDesc: "Bayar via PermataMobile X atau ATM Permata",
    colorHex: "#008850",
    accountPrefix: "8528",
  },
  // E-Wallet
  {
    id: "ewallet_gopay",
    category: "ewallet",
    name: "GoPay",
    providerName: "Gojek Ecosystem",
    shortDesc: "Konfirmasi instan di aplikasi Gojek / GoPay",
    badge: "Praktis",
    colorHex: "#00AA13",
  },
  {
    id: "ewallet_ovo",
    category: "ewallet",
    name: "OVO",
    providerName: "OVO Payment",
    shortDesc: "Push notification pembayaran ke aplikasi OVO",
    colorHex: "#4C2A86",
  },
  {
    id: "ewallet_dana",
    category: "ewallet",
    name: "DANA",
    providerName: "DANA Indonesia",
    shortDesc: "Verifikasi saldo dompet digital akun DANA",
    badge: "Favorit",
    colorHex: "#118EEA",
  },
  {
    id: "ewallet_shopeepay",
    category: "ewallet",
    name: "ShopeePay",
    providerName: "Sea Limited",
    shortDesc: "Bayar mudah dengan verifikasi aplikasi Shopee",
    colorHex: "#EE4D2D",
  },
  {
    id: "ewallet_linkaja",
    category: "ewallet",
    name: "LinkAja",
    providerName: "Telkomsel / Finarya",
    shortDesc: "Bayar via aplikasi LinkAja",
    colorHex: "#ED1C24",
  },
  // QRIS
  {
    id: "qris",
    category: "qris",
    name: "QRIS Nasional",
    providerName: "Semua Aplikasi Pembayaran",
    shortDesc: "Pindai kode QR dari BCA, GoPay, OVO, DANA, dll.",
    badge: "Scan QR",
    colorHex: "#E11931",
  },
];

const PAYMENT_METHOD_MAP = new Map<string, PaymentMethodDefinition>(
  PAYMENT_METHODS.map((m) => [m.id, m])
);

export function getAllowedPaymentMethod(
  methodId: string | null | undefined
): PaymentMethodDefinition | null {
  if (!methodId || typeof methodId !== "string") return null;
  return PAYMENT_METHOD_MAP.get(methodId) ?? null;
}

/**
 * Safely parses a quantity from query params or user input.
 * Returns `0` if `maxStock === 0` (out of stock), otherwise a positive integer
 * clamped to `maxStock` (or `MAX_ITEM_QUANTITY` when stock is unconfigured).
 */
export function parseSafeQuantity(
  raw: string | number | null | undefined,
  maxStock?: number | null
): number {
  if (typeof maxStock === "number" && maxStock <= 0) {
    return 0;
  }

  const num = typeof raw === "number" ? raw : Number(raw);
  const safeBase =
    !Number.isFinite(num) || !Number.isInteger(num) || num < 1 ? 1 : num;

  const upperBound =
    typeof maxStock === "number" && maxStock > 0
      ? Math.min(maxStock, MAX_ITEM_QUANTITY)
      : MAX_ITEM_QUANTITY;

  return Math.min(safeBase, upperBound);
}

export interface RequestedCheckoutItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface AuthoritativeProductRecord {
  id: string;
  name: string;
  price: number;
  images?: string[] | null;
  category?: { name?: string | null } | null;
  product_variants?: {
    id: string;
    size: string;
    color_name: string;
    color_hex?: string;
    stock: number;
  }[];
}

export interface PricedCheckoutItem {
  productId: string;
  variantId: string | null;
  productName: string;
  productImage: string | null;
  category: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export type CheckoutPricingResult =
  | { ok: true; pricedItems: PricedCheckoutItem[]; totalAmount: number }
  | { ok: false; error: string };

/**
 * Validates requested items against authoritative database product records and computes
 * the exact order total strictly from database prices (never trusting client prices).
 */
export function validateAndPriceCheckoutItems(
  requestedItems: RequestedCheckoutItem[],
  productMap: Map<string, AuthoritativeProductRecord>
): CheckoutPricingResult {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { ok: false, error: "Daftar barang checkout tidak boleh kosong." };
  }

  if (requestedItems.length > 50) {
    return { ok: false, error: "Jumlah item checkout melebihi batas maksimal." };
  }

  const pricedItems: PricedCheckoutItem[] = [];
  const requestedQtyPerVariant = new Map<string, number>();

  for (const item of requestedItems) {
    if (!item || typeof item.productId !== "string" || !item.productId.trim()) {
      return { ok: false, error: "ID produk tidak valid." };
    }

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      item.quantity > MAX_ITEM_QUANTITY
    ) {
      return {
        ok: false,
        error: `Kuantitas produk harus berupa bilangan bulat antara 1 dan ${MAX_ITEM_QUANTITY}.`,
      };
    }

    const dbProduct = productMap.get(item.productId);
    if (!dbProduct) {
      return { ok: false, error: "Salah satu produk tidak ditemukan di katalog." };
    }

    const unitPrice = Math.round(Number(dbProduct.price));
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return { ok: false, error: `Harga produk "${dbProduct.name}" tidak valid.` };
    }

    const size = String(item.size || "").trim();
    const color = String(item.color || "").trim();

    if (size.length > MAX_VARIANT_LABEL_LENGTH || color.length > MAX_VARIANT_LABEL_LENGTH) {
      return { ok: false, error: "Label ukuran atau warna terlalu panjang." };
    }

    // Validate variant & stock if product has variants in database
    const variants = dbProduct.product_variants || [];
    let matchedVariantId: string | null = null;
    if (variants.length > 0) {
      const matchedVariant = findMatchingVariant(variants, size, color);

      if (!matchedVariant) {
        return {
          ok: false,
          error: `Varian (${size} / ${color}) untuk "${dbProduct.name}" tidak tersedia.`,
        };
      }

      const prevRequested = requestedQtyPerVariant.get(matchedVariant.id) || 0;
      const cumulativeQty = prevRequested + item.quantity;
      if (cumulativeQty > matchedVariant.stock) {
        return {
          ok: false,
          error: `Stok "${dbProduct.name}" (${matchedVariant.size} / ${matchedVariant.color_name}) tidak mencukupi (tersisa ${matchedVariant.stock}).`,
        };
      }
      requestedQtyPerVariant.set(matchedVariant.id, cumulativeQty);
      matchedVariantId = matchedVariant.id;
    }

    const displaySize = size || "Standard";
    const displayColor = color || "Default";

    pricedItems.push({
      productId: dbProduct.id,
      variantId: matchedVariantId,
      productName: `${dbProduct.name} - ${displaySize} / ${displayColor}`,
      productImage: dbProduct.images?.[0] || null,
      category: dbProduct.category?.name || "Fashion",
      price: unitPrice,
      quantity: item.quantity,
      size: displaySize,
      color: displayColor,
    });
  }

  const totalAmount = pricedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
    return { ok: false, error: "Total pembayaran tidak valid." };
  }

  return { ok: true, pricedItems, totalAmount };
}
