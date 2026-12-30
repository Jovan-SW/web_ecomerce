import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { resolveAuthenticatedCheckout } from "@/utils/checkout-server";
import { createServerXenditInvoice } from "@/utils/xendit";
import type { Order, OrderItem, OrderWithItems } from "@/types/database";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("API GET /api/orders error:", error.message);
      return NextResponse.json(
        { error: "Gagal mengambil riwayat pesanan." },
        { status: 500 }
      );
    }

    return NextResponse.json({ orders: data || [] });
  } catch (err) {
    console.error("API GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const resolved = await resolveAuthenticatedCheckout(req);
    if (!resolved.ok) {
      return NextResponse.json(
        { error: resolved.error },
        { status: resolved.status }
      );
    }

    const { supabase, user, method, fromCart, pricedItems, totalAmount } = resolved;
    const adminClient = createAdminClient();
    const writer = adminClient ?? supabase;

    // Catatan mode simulasi portfolio: ketersediaan stok tetap divalidasi oleh
    // resolveAuthenticatedCheckout, namun stok di `product_variants` sengaja tidak
    // dikurangi agar seluruh pengunjung demo tetap dapat mencoba checkout.

    // 1. Create optional Xendit Sandbox invoice using server-verified totals
    const xenditResult = await createServerXenditInvoice({
      amount: totalAmount,
      description: `Pembelian Simulasi Jovique - ${method.name}`,
      payerEmail: user.email,
      customerName:
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : "Pelanggan Jovique",
      items: pricedItems,
    });

    const xenditInvoiceId = xenditResult.invoice?.id || xenditResult.fallbackInvoiceId;
    const xenditInvoiceUrl = xenditResult.invoice?.invoice_url || null;
    const nowIso = new Date().toISOString();
    const paymentMethodLabel = `${method.name} (Simulasi)`;

    // 2. Persist order to Supabase — biarkan Postgres mengisi `id` sesuai tipe kolom
    // (uuid default gen_random_uuid() atau text default) agar tidak gagal invalid uuid syntax.
    const { data: orderData, error: orderError } = await writer
      .from("orders")
      .insert({
        user_id: user.id,
        total_amount: totalAmount,
        status: "PAID",
        payment_method: paymentMethodLabel,
        paid_at: nowIso,
        xendit_invoice_id: xenditInvoiceId,
        xendit_invoice_url: xenditInvoiceUrl,
      })
      .select()
      .single();

    if (orderError || !orderData) {
      console.error(
        `API POST /api/orders DB insert error (adminClient=${Boolean(adminClient)}):`,
        orderError?.message
      );
      return NextResponse.json(
        {
          error:
            "Gagal menyimpan pesanan ke database. Keranjang Anda tidak dihapus—silakan coba kembali.",
        },
        { status: 500 }
      );
    }

    const orderItemsToInsert = pricedItems.map((it) => ({
      order_id: orderData.id,
      product_id: it.productId,
      product_name: it.productName,
      product_image: it.productImage,
      price: it.price,
      quantity: it.quantity,
    }));

    const { data: itemsData, error: itemsError } = await writer
      .from("order_items")
      .insert(orderItemsToInsert)
      .select();

    if (itemsError || !itemsData) {
      console.error("API POST /api/orders order_items insert error:", itemsError?.message);
      // Clean up orphaned order row if admin client can delete it
      if (adminClient) {
        await adminClient.from("orders").delete().eq("id", orderData.id);
      }
      return NextResponse.json(
        {
          error:
            "Gagal menyimpan detail barang pesanan. Keranjang Anda tidak dihapus—silakan coba kembali.",
        },
        { status: 500 }
      );
    }

    if (fromCart) {
      const { error: clearErr } = await supabase
        .from("carts")
        .delete()
        .eq("user_id", user.id);

      if (clearErr) {
        console.warn("API POST /api/orders clear cart warn:", clearErr.message);
      }
    }

    const finalOrder: OrderWithItems = {
      ...(orderData as Order),
      order_items: itemsData as OrderItem[],
    };

    return NextResponse.json(
      { order: finalOrder, persistedToDb: true },
      { status: 201 }
    );
  } catch (err) {
    console.error("API POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat memproses pesanan." },
      { status: 500 }
    );
  }
}
