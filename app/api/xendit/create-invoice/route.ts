import { NextResponse } from "next/server";
import { resolveAuthenticatedCheckout } from "@/utils/checkout-server";
import { createServerXenditInvoice } from "@/utils/xendit";

export async function POST(req: Request) {
  try {
    const resolved = await resolveAuthenticatedCheckout(req);
    if (!resolved.ok) {
      return NextResponse.json(
        { success: false, error: resolved.error },
        { status: resolved.status }
      );
    }

    const { user, method, pricedItems, totalAmount } = resolved;

    const xenditResult = await createServerXenditInvoice({
      amount: totalAmount,
      description: `Pembelian Jovique - ${method.name}`,
      payerEmail: user.email,
      customerName:
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : "Pelanggan Jovique",
      items: pricedItems,
    });

    if (!xenditResult.success || !xenditResult.invoice) {
      return NextResponse.json(
        {
          success: false,
          fallbackInvoiceId: xenditResult.fallbackInvoiceId,
          error: xenditResult.message || "Gagal membuat invoice pembayaran.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      invoice: xenditResult.invoice,
    });
  } catch (error) {
    console.error("Error pada API create-invoice Xendit:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Terjadi kesalahan internal saat membuat invoice.",
      },
      { status: 500 }
    );
  }
}
