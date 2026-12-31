import test from "node:test";
import assert from "node:assert/strict";

// Seam 1: Auth, External URL, Webhook & JSON-LD Security (utils/security.ts)
test("Auth redirect sanitizer blocks open redirects and supports ?redirect= fallback", async () => {
  const { sanitizeRedirectPath, resolveAuthRedirect, sanitizeExternalUrl } =
    await import("../utils/security.ts");

  assert.equal(sanitizeRedirectPath("/cart"), "/cart");
  assert.equal(
    sanitizeRedirectPath("/checkout?buyNow=true&productId=abc"),
    "/checkout?buyNow=true&productId=abc"
  );
  assert.equal(sanitizeRedirectPath("/profile?tab=orders"), "/profile?tab=orders");

  // Open redirect attack vectors MUST fall back to "/"
  assert.equal(sanitizeRedirectPath("@evil.com"), "/");
  assert.equal(sanitizeRedirectPath("//evil.com"), "/");
  assert.equal(sanitizeRedirectPath("https://evil.com"), "/");
  assert.equal(sanitizeRedirectPath("http://evil.com/cart"), "/");
  assert.equal(sanitizeRedirectPath("/\\evil.com"), "/");
  assert.equal(sanitizeRedirectPath("javascript:alert(1)"), "/");
  assert.equal(sanitizeRedirectPath("/\r\nSet-Cookie: a=1"), "/");
  assert.equal(sanitizeRedirectPath(""), "/");
  assert.equal(sanitizeRedirectPath(null), "/");

  // Supports both ?next= and ?redirect= params cleanly
  assert.equal(
    resolveAuthRedirect(new URLSearchParams("redirect=/cart")),
    "/cart"
  );
  assert.equal(
    resolveAuthRedirect(new URLSearchParams("next=/profile")),
    "/profile"
  );
  assert.equal(
    resolveAuthRedirect(new URLSearchParams("redirect=//evil.com")),
    "/"
  );

  // External invoice URL sanitization (blocks javascript:/http:/data: XSS)
  assert.equal(
    sanitizeExternalUrl("https://checkout-staging.xendit.co/v2/abc"),
    "https://checkout-staging.xendit.co/v2/abc"
  );
  assert.equal(sanitizeExternalUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeExternalUrl("http://insecure.example.com"), null);
  assert.equal(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeExternalUrl(null), null);
});

test("Webhook token verifier uses strict verification and fails closed", async () => {
  const { verifyWebhookToken, safeJsonLd } = await import("../utils/security.ts");

  assert.equal(verifyWebhookToken("secret-token-123", "secret-token-123"), true);
  assert.equal(verifyWebhookToken("wrong-token", "secret-token-123"), false);
  assert.equal(verifyWebhookToken("secret-token-12", "secret-token-123"), false);
  assert.equal(verifyWebhookToken("", "secret-token-123"), false);
  assert.equal(verifyWebhookToken(null, "secret-token-123"), false);
  assert.equal(verifyWebhookToken("anything", ""), false);
  assert.equal(verifyWebhookToken("anything", undefined), false);

  // JSON-LD XSS escape & undefined safety
  const serialized = safeJsonLd({ name: "</script><script>alert(1)</script>" });
  assert.equal(serialized.includes("</script>"), false);
  assert.equal(serialized.includes("\\u003c/script>"), true);
  assert.equal(safeJsonLd(undefined), "null");
});

// Seam 2: Search Engine & PostgREST Filter Sanitization (utils/search.ts)
test("Search engine normalizes synonym keys, blocks punctuation-only match-all, and escapes PostgREST wildcards", async () => {
  const {
    SYNONYM_MAP,
    normalizeQuery,
    getSearchSqlTerms,
    getSearchSuggestions,
    sanitizePostgrestSearchTerm,
    searchProducts,
  } = await import("../utils/search.ts");

  const normalizedTrending = normalizeQuery("Tas & Aksesoris");
  assert.ok(
    SYNONYM_MAP[normalizedTrending],
    `Expected SYNONYM_MAP to contain normalized key "${normalizedTrending}"`
  );

  // PostgREST wildcard & filter injection sanitization
  assert.equal(
    sanitizePostgrestSearchTerm('kaos_100%,(id.eq.1):"a"'),
    "kaos 100 id eq 1 a"
  );
  const sqlTerms = getSearchSqlTerms("kaos_polos%,(or)");
  for (const term of sqlTerms) {
    assert.equal(
      /[_,%().*:\\"]/.test(term),
      false,
      `Unsafe char in SQL term: "${term}"`
    );
  }

  const mockProducts = [
    {
      id: "p1",
      name: "Urban Utility Canvas Tote",
      slug: "urban-tote",
      tagline: "Daily carry",
      description: "Heavy duty canvas",
      price: 250000,
      materials: "Canvas",
      fit_type: "Regular",
      gender: "unisex",
      images: [],
      category: { id: "c1", name: "Accessories", slug: "accessories-headwear" },
      product_variants: [{ color_name: "Black", size: "OS", stock: 5 }],
    },
  ];

  // Finds matching product by Indonesian synonym
  const results = searchProducts(mockProducts, "Tas & Aksesoris");
  assert.equal(results.length, 1);
  assert.equal(results[0].id, "p1");

  // Punctuation/wildcard-only queries MUST NOT return the full catalog
  assert.deepEqual(searchProducts(mockProducts, "%%%"), []);
  assert.deepEqual(searchProducts(mockProducts, "???"), []);

  // No duplicate suggestions for "tas"
  const tasSuggestions = getSearchSuggestions("tas", mockProducts, 10);
  const tasDescriptions = tasSuggestions.filter(
    (s) => s.subtitle === "Tas, Topi & Aksesoris"
  );
  assert.equal(tasDescriptions.length, 1);
});

test("Search input URL sync ignores lagging self-dispatched URL updates so typed text never disappears", async () => {
  const { shouldSyncSearchInputFromUrl } = await import("../utils/search.ts");

  const selfDispatched = new Map();

  // Scenario 1: User typed "ka", paused 250ms (dispatched ?q=ka), then continued typing "kaos hitam".
  // When lagging URL transition resolves with urlQuery="ka", it MUST NOT overwrite "kaos hitam".
  selfDispatched.set("ka", 1000 + 3000);
  assert.equal(
    shouldSyncSearchInputFromUrl({
      urlQuery: "ka",
      currentInput: "kaos hitam",
      selfDispatchedQueries: selfDispatched,
      hasPendingDebounce: false,
      now: 1500,
    }),
    false
  );
  // Entry is consumed once seen
  assert.equal(selfDispatched.has("ka"), false);

  // Scenario 2: User cleared "kaos" (dispatched ?q="") and immediately started typing "sepatu".
  // When lagging URL transition resolves with urlQuery="", it MUST NOT erase "sepatu"!
  selfDispatched.set("", 2000 + 3000);
  assert.equal(
    shouldSyncSearchInputFromUrl({
      urlQuery: "",
      currentInput: "sepatu",
      selfDispatchedQueries: selfDispatched,
      hasPendingDebounce: true,
      now: 2400,
    }),
    false
  );

  // Scenario 3: External navigation (e.g. Navbar search or Browser Back after TTL) SHOULD sync input
  assert.equal(
    shouldSyncSearchInputFromUrl({
      urlQuery: "jaket kulit",
      currentInput: "sepatu",
      selfDispatchedQueries: selfDispatched,
      hasPendingDebounce: false,
      now: 6000,
    }),
    true
  );
});

// Seam 3: Cart Validation & Stock Caps (utils/cart.ts)
test("Cart helpers enforce positive integer qty, stock limits, and temp ID guard", async () => {
  const {
    getVariantStock,
    validateCartAddition,
    validateCartQuantityUpdate,
    isTempCartId,
  } = await import("../utils/cart.ts");

  const product = {
    id: "prod-1",
    product_variants: [
      { id: "v1", size: "M", color_name: "Black", color_hex: "#000000", stock: 3 },
      { id: "v2", size: "L", color_name: "Black", color_hex: "#000000", stock: 0 },
    ],
  };

  assert.equal(getVariantStock(product, "M", "Black"), 3);
  assert.equal(getVariantStock(product, "L", "Black"), 0);

  assert.equal(validateCartAddition(product, "M", "Black", 0, 0).valid, false);
  assert.equal(validateCartAddition(product, "M", "Black", -2, 0).valid, false);
  assert.equal(validateCartAddition(product, "M", "Black", 1.5, 0).valid, false);
  assert.equal(validateCartAddition(product, "M", "Black", 2, 2).valid, false);
  assert.equal(validateCartAddition(product, "M", "Black", 1, 2).valid, true);
  assert.equal(validateCartAddition(product, "L", "Black", 1, 0).valid, false);

  assert.equal(validateCartQuantityUpdate(product, "M", "Black", 4).valid, false);
  assert.equal(validateCartQuantityUpdate(product, "M", "Black", 3).valid, true);

  assert.equal(isTempCartId("temp-1700000000"), true);
  assert.equal(isTempCartId("550e8400-e29b-41d4-a716-446655440000"), false);
});

// Seam 4: Checkout & Server-Side Pricing (utils/checkout.ts)
test("Checkout pricing uses DB prices only, blocks negative/out-of-stock qty, and caps upper bounds", async () => {
  const {
    parseSafeQuantity,
    validateAndPriceCheckoutItems,
    getAllowedPaymentMethod,
  } = await import("../utils/checkout.ts");

  assert.equal(parseSafeQuantity("-5"), 1);
  assert.equal(parseSafeQuantity("0"), 1);
  assert.equal(parseSafeQuantity("abc"), 1);
  assert.equal(parseSafeQuantity("3"), 3);
  assert.equal(parseSafeQuantity("10", 4), 4);
  assert.equal(parseSafeQuantity("10", 0), 0);
  assert.equal(parseSafeQuantity("500", null), 99);

  assert.ok(getAllowedPaymentMethod("va_bca"));
  assert.equal(getAllowedPaymentMethod("fake_free_method"), null);

  const dbProducts = new Map([
    [
      "prod-1",
      {
        id: "prod-1",
        name: "Jovique Linen Shirt",
        price: 450000,
        images: ["https://example.com/shirt.jpg"],
        category: { name: "Shirts & Flannels" },
        product_variants: [
          { id: "v1", size: "M", color_name: "White", stock: 2 },
        ],
      },
    ],
  ]);

  const validResult = validateAndPriceCheckoutItems(
    [{ productId: "prod-1", size: "M", color: "White", quantity: 2 }],
    dbProducts
  );
  assert.equal(validResult.ok, true);
  if (validResult.ok) {
    assert.equal(validResult.totalAmount, 900000);
    assert.equal(validResult.pricedItems[0].price, 450000);
    assert.equal(validResult.pricedItems[0].variantId, "v1");
  }

  assert.equal(
    validateAndPriceCheckoutItems(
      [{ productId: "prod-1", size: "M", color: "White", quantity: 5 }],
      dbProducts
    ).ok,
    false
  );
  assert.equal(
    validateAndPriceCheckoutItems(
      [{ productId: "prod-1", size: "M", color: "White", quantity: -1 }],
      dbProducts
    ).ok,
    false
  );
  assert.equal(
    validateAndPriceCheckoutItems(
      [{ productId: "non-existent", size: "M", color: "White", quantity: 1 }],
      dbProducts
    ).ok,
    false
  );
});
