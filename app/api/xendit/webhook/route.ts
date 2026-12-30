import { NextResponse } from "next/server";
import { verifyWebhookToken } from "@/utils/security";
import { createAdminClient } from "@/utils/supabase/admin";

const ALLOWED_WEBHOOK_STATUSES = new Set(["PAID", "SETTLED", "EXPIRED", "PENDING"]);
const TERMINAL_PAID_STATUSES = new Set(["PAID", "SETTLED"]);

export async function POST(req: Request) {
  const expectedToken = process.env.XENDIT_WEBHOOK_VERIFICATION_TOKEN;
  if (!expectedToken) {
    return NextResponse.json(
      { error: "Webhook verification token belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const receivedToken = req.headers.get("x-callback-token");
  if (!verifyWebhookToken(receivedToken, expectedToken)) {
    return NextResponse.json(
      { error: "Invalid webhook verification token." },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body webhook harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: "Payload webhook harus berupa objek JSON." },
      { status: 400 }
    );
  }

  const payload = rawBody as {
    id?: unknown;
    status?: unknown;
    amount?: unknown;
    paid_amount?: unknown;
    paid_at?: unknown;
  };

  const invoiceId = typeof payload.id === "string" ? payload.id.trim() : "";
  const status =
    typeof payload.status === "string" ? payload.status.trim().toUpperCase() : "";

  if (!invoiceId || !status || !ALLOWED_WEBHOOK_STATUSES.has(status)) {
    return NextResponse.json(
      { error: "Payload webhook Xendit tidak valid." },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Server admin database key belum dikonfigurasi untuk memproses webhook." },
      { status: 503 }
    );
  }

  const { data: existingOrder, error: findErr } = await adminClient
    .from("orders")
    .select("id, status, total_amount, paid_at")
    .eq("xendit_invoice_id", invoiceId)
    .maybeSingle();

  if (findErr) {
    console.error("Xendit webhook lookup error:", findErr.message);
    return NextResponse.json(
      { error: "Gagal mencari pesanan terkait." },
      { status: 500 }
    );
  }

  if (!existingOrder) {
    return NextResponse.json(
      { error: "Pesanan untuk invoice tersebut tidak ditemukan." },
      { status: 404 }
    );
  }

  // Idempotency: ignore duplicate notifications once already paid/settled
  if (TERMINAL_PAID_STATUSES.has(existingOrder.status.toUpperCase())) {
    return NextResponse.json({
      received: true,
      idempotent: true,
      orderId: existingOrder.id,
      status: existingOrder.status,
    });
  }

  // Verify amount matches authoritative order total when marking paid/settled
  if (TERMINAL_PAID_STATUSES.has(status)) {
    const reportedAmount = Number(payload.paid_amount ?? payload.amount);
    if (
      !Number.isFinite(reportedAmount) ||
      Math.round(reportedAmount) !== Math.round(existingOrder.total_amount)
    ) {
      return NextResponse.json(
        { error: "Nominal pembayaran tidak sesuai dengan total pesanan." },
        { status: 400 }
      );
    }
  }

  const paidAt =
    TERMINAL_PAID_STATUSES.has(status)
      ? typeof payload.paid_at === "string"
        ? payload.paid_at
        : new Date().toISOString()
      : existingOrder.paid_at;

  const { error: updateErr } = await adminClient
    .from("orders")
    .update({
      status,
      paid_at: paidAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", existingOrder.id);

  if (updateErr) {
    console.error("Xendit webhook order update error:", updateErr.message);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    received: true,
    orderId: existingOrder.id,
    status,
  });
}
