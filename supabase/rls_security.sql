-- ============================================================================
-- JOVIQUE E-COMMERCE — COMPREHENSIVE ROW LEVEL SECURITY (RLS) & DB HARDENING
-- Jalankan script ini di Supabase Dashboard -> SQL Editor (idempotent / aman
-- dijalankan ulang).
--
-- PENTING:
-- 1. Script ini secara otomatis menghapus SEMUA policy lama pada tabel target
--    agar tidak ada policy permisif peninggalan lama yang tetap aktif (OR-ed).
-- 2. Pembuatan pesanan dilakukan di server (/api/orders) menggunakan
--    `SUPABASE_SERVICE_ROLE_KEY` sehingga user biasa TIDAK bisa memalsukan
--    harga/status order langsung lewat PostgREST. Stok produk tidak dikurangi
--    pada mode simulasi portfolio agar demo selalu dapat dicoba.
-- ============================================================================

-- 1. AKTIFKAN RLS & BERSIHKAN SELURUH POLICY LAMA PADA TABEL PUBLIC
DO $$
DECLARE
  tbl text;
  pol record;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'products',
    'categories',
    'banners',
    'product_variants',
    'profiles',
    'carts',
    'wishlists',
    'orders',
    'order_items'
  ] LOOP
    IF EXISTS (
      SELECT 1 FROM pg_tables
      WHERE schemaname = 'public' AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);

      FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- 2. KATALOG PUBLIK (READ-ONLY UNTUK ANON & AUTHENTICATED; WRITE HANYA SERVICE ROLE)
-- ============================================================================
CREATE POLICY "Public read products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read active banners"
  ON public.banners FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Public read product variants"
  ON public.product_variants FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- 3. PROFILES (PRIVASI DATA PENGGUNA: HANYA PEMILIK AKUN)
-- ============================================================================
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND email = COALESCE(auth.jwt() ->> 'email', email)
  );

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND email = COALESCE(auth.jwt() ->> 'email', email)
  );

-- ============================================================================
-- 4. CARTS (CRUD KETAT MILIK USER SENDIRI + INTEGRITAS KUANTITAS & UNIK)
-- ============================================================================
CREATE POLICY "Users can view own carts"
  ON public.carts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own carts"
  ON public.carts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND quantity > 0 AND quantity <= 99);

CREATE POLICY "Users can update own carts"
  ON public.carts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND quantity > 0 AND quantity <= 99);

CREATE POLICY "Users can delete own carts"
  ON public.carts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================================
-- 5. WISHLISTS (HANYA PEMILIK AKUN)
-- ============================================================================
CREATE POLICY "Users can view own wishlists"
  ON public.wishlists FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wishlists"
  ON public.wishlists FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own wishlists"
  ON public.wishlists FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================================
-- 6. ORDERS & ORDER_ITEMS (READ-ONLY UNTUK CLIENT; WRITE HANYA SERVER SERVICE ROLE)
-- Mencegah manipulasi harga (total_amount = 1) atau pemalsuan status = 'PAID'
-- langsung dari browser DevTools. Pastikan `SUPABASE_SERVICE_ROLE_KEY` terpasang
-- di environment server untuk API `/api/orders` dan `/api/xendit/webhook`.
-- ============================================================================
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND o.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 7. INTEGRITY CHECK CONSTRAINTS & PERFORMANCE INDEXES
-- Normalisasi data lama lebih dulu + pakai NOT VALID agar script tidak gagal
-- bila sudah ada data uji lama, sementara semua data baru wajib lolos aturan.
-- ============================================================================
UPDATE public.orders
SET status = UPPER(status)
WHERE status IS NOT NULL AND status <> UPPER(status);

-- Bersihkan duplikat lama di carts & wishlists sebelum memasang unique index
DELETE FROM public.carts a
USING public.carts b
WHERE a.ctid < b.ctid
  AND a.user_id = b.user_id
  AND a.product_id = b.product_id
  AND a.size = b.size
  AND a.color = b.color;

DELETE FROM public.wishlists a
USING public.wishlists b
WHERE a.ctid < b.ctid
  AND a.user_id = b.user_id
  AND a.product_id = b.product_id;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'carts_quantity_range') THEN
    ALTER TABLE public.carts
      ADD CONSTRAINT carts_quantity_range CHECK (quantity > 0 AND quantity <= 99) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'product_variants_stock_nonnegative') THEN
    ALTER TABLE public.product_variants
      ADD CONSTRAINT product_variants_stock_nonnegative CHECK (stock >= 0) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_total_amount_positive') THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_total_amount_positive CHECK (total_amount > 0) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_status_allowed') THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_status_allowed
      CHECK (status IN ('PENDING', 'PAID', 'SETTLED', 'EXPIRED', 'CANCELLED')) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'order_items_quantity_positive') THEN
    ALTER TABLE public.order_items
      ADD CONSTRAINT order_items_quantity_positive CHECK (quantity > 0 AND price >= 0) NOT VALID;
  END IF;
END $$;

-- Unique index untuk mencegah duplikat baris keranjang / wishlist saat race condition
CREATE UNIQUE INDEX IF NOT EXISTS carts_user_product_variant_uidx
  ON public.carts (user_id, product_id, size, color);

CREATE UNIQUE INDEX IF NOT EXISTS wishlists_user_product_uidx
  ON public.wishlists (user_id, product_id);

-- Index untuk mempercepat query riwayat pesanan, webhook lookup, dan evaluasi RLS order_items
CREATE INDEX IF NOT EXISTS orders_user_id_created_at_idx
  ON public.orders (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS orders_xendit_invoice_id_idx
  ON public.orders (xendit_invoice_id);

CREATE INDEX IF NOT EXISTS order_items_order_id_idx
  ON public.order_items (order_id);

-- ============================================================================
-- 8. PRIVILEGE ESCALATION LOCKDOWN: RPC public.pilih_role_user (SEMUA OVERLOAD)
-- Mencegah user anon/authenticated memanggil pilih_role_user('admin') dari DevTools.
-- ============================================================================
DO $$
DECLARE
  fn_sig regprocedure;
BEGIN
  FOR fn_sig IN
    SELECT p.oid::regprocedure
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'pilih_role_user'
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', fn_sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', fn_sig);
  END LOOP;
END $$;
