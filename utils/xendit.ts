import { randomUUID } from "node:crypto";
import type { PricedCheckoutItem } from "./checkout";

export interface XenditInvoiceSummary {
  id: string;
  external_id: string;
  invoice_url: string;
  status: string;
  amount: number;
  expiry_date?: string;
  available_banks?: unknown;
  available_ewallets?: unknown;
  available_qr_codes?: unknown;
}

export interface CreateXenditInvoiceResult {
  success: boolean;
  invoice?: XenditInvoiceSummary;
  fallbackInvoiceId: string;
  message?: string;
}

/**
 * Creates a Xendit v2 invoice strictly using server-validated amounts and items.
 * Never returns raw upstream credentials or verbose provider error payloads to clients.
 */
export async function createServerXenditInvoice(params: {
  amount: number;
  description: string;
  payerEmail?: string | null;
  customerName?: string | null;
  items: PricedCheckoutItem[];
}): Promise<CreateXenditInvoiceResult> {
  const uniqueSuffix = randomUUID().slice(0, 8).toUpperCase();
  const externalId = `INV-JVQ-${Date.now()}-${uniqueSuffix}`;
  const secretKey = process.env.XENDIT_SECRET_KEY;

  if (!secretKey) {
    return {
      success: false,
      fallbackInvoiceId: `INV-SIM-${Date.now()}-${uniqueSuffix}`,
      message: "Konfigurasi gateway pembayaran belum aktif (menggunakan mode simulasi).",
    };
  }

  const authHeader = "Basic " + Buffer.from(`${secretKey}:`).toString("base64");

  const payload = {
    external_id: externalId,
    amount: Math.round(params.amount),
    description: params.description,
    invoice_duration: 86400,
    payer_email: params.payerEmail || undefined,
    customer: params.customerName ? { given_names: params.customerName } : undefined,
    items: params.items.map((it) => ({
      name: it.productName,
      quantity: it.quantity,
      price: Math.round(it.price),
      category: it.category || "Fashion",
    })),
    currency: "IDR",
  };

  try {
    const response = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    const data = await response.json();

    if (!response.ok) {
      console.warn("Xendit invoice creation failed with status:", response.status);
      return {
        success: false,
        fallbackInvoiceId: externalId,
        message: "Gagal membuat invoice gateway pembayaran.",
      };
    }

    return {
      success: true,
      fallbackInvoiceId: externalId,
      invoice: {
        id: data.id,
        external_id: data.external_id,
        invoice_url: data.invoice_url,
        status: data.status,
        amount: data.amount,
        expiry_date: data.expiry_date,
        available_banks: data.available_banks,
        available_ewallets: data.available_ewallets,
        available_qr_codes: data.available_qr_codes,
      },
    };
  } catch (err) {
    console.error("Unexpected Xendit API error:", err);
    return {
      success: false,
      fallbackInvoiceId: `INV-SIM-${Date.now()}-${uniqueSuffix}`,
      message: "Koneksi ke gateway pembayaran gagal.",
    };
  }
}
