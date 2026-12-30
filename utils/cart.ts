import type { ProductVariant } from "@/types/database";

export type VariantLike = Pick<
  ProductVariant,
  "id" | "size" | "color_name" | "stock"
> & {
  color_hex?: string | null;
};

export interface ProductWithVariantsLike {
  id: string;
  product_variants?: VariantLike[];
}

export interface CartValidationResult {
  valid: boolean;
  reason?: string;
  availableStock?: number;
}

/**
 * Checks whether a cart ID is an optimistic client-only temporary ID.
 */
export function isTempCartId(cartId: string): boolean {
  return !cartId || cartId.startsWith("temp-");
}

/**
 * Finds the matching variant for `(size, color)` case-insensitively across
 * `color_name` and `color_hex`. Single source of truth for cart & checkout.
 */
export function findMatchingVariant<T extends VariantLike>(
  variants: T[] | null | undefined,
  size: string,
  color: string
): T | null {
  if (!variants || variants.length === 0) return null;

  const normalizedSize = size.trim().toLowerCase();
  const normalizedColor = color.trim().toLowerCase();

  return (
    variants.find(
      (v) =>
        v.size.trim().toLowerCase() === normalizedSize &&
        (v.color_name.trim().toLowerCase() === normalizedColor ||
          (Boolean(v.color_hex) &&
            v.color_hex!.trim().toLowerCase() === normalizedColor))
    ) ?? null
  );
}

/**
 * Finds the stock for a given (size, color) variant on a product.
 * Returns `null` if the product has no variants configured at all.
 */
export function getVariantStock(
  product: ProductWithVariantsLike | null | undefined,
  size: string,
  color: string
): number | null {
  const variants = product?.product_variants;
  if (!variants || variants.length === 0) {
    return null;
  }

  const match = findMatchingVariant(variants, size, color);
  return match ? Math.max(0, Number(match.stock) || 0) : 0;
}

/**
 * Validates adding `addQuantity` of a variant when `existingCartQuantity` is already in cart.
 */
export function validateCartAddition(
  product: ProductWithVariantsLike | null | undefined,
  size: string,
  color: string,
  addQuantity: number,
  existingCartQuantity: number = 0
): CartValidationResult {
  if (!Number.isInteger(addQuantity) || addQuantity <= 0) {
    return { valid: false, reason: "Jumlah produk harus berupa bilangan bulat positif." };
  }

  if (!size.trim() || !color.trim()) {
    return { valid: false, reason: "Pilih ukuran dan warna produk terlebih dahulu." };
  }

  const stock = getVariantStock(product, size, color);
  if (stock !== null) {
    if (stock <= 0) {
      return {
        valid: false,
        availableStock: 0,
        reason: "Maaf, stok untuk varian ini sedang habis.",
      };
    }

    const totalRequested = Math.max(0, existingCartQuantity) + addQuantity;
    if (totalRequested > stock) {
      return {
        valid: false,
        availableStock: stock,
        reason: `Stok tidak mencukupi. Maksimal tersedia ${stock} unit untuk varian ini.`,
      };
    }
  }

  return { valid: true, availableStock: stock ?? undefined };
}

/**
 * Validates setting a cart item's quantity directly to `newQuantity`.
 * Values <= 0 are treated as removal by the caller, so positive non-zero values are checked here.
 */
export function validateCartQuantityUpdate(
  product: ProductWithVariantsLike | null | undefined,
  size: string,
  color: string,
  newQuantity: number
): CartValidationResult {
  if (!Number.isInteger(newQuantity)) {
    return { valid: false, reason: "Jumlah produk harus berupa angka bulat." };
  }

  if (newQuantity <= 0) {
    return { valid: true };
  }

  const stock = getVariantStock(product, size, color);
  if (stock !== null && newQuantity > stock) {
    return {
      valid: false,
      availableStock: stock,
      reason: `Maksimal stok tersedia untuk varian ini adalah ${stock} unit.`,
    };
  }

  return { valid: true, availableStock: stock ?? undefined };
}
