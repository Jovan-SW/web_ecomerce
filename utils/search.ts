import type { ProductWithDetails } from "@/types/database";

/**
 * Daftar kata kunci tren & rekomendasi utama yang selaras dengan katalog aktif Jovique.
 */
export const DEFAULT_TRENDING_KEYWORDS = [
  "Kaos",
  "Kemeja",
  "Jaket Kulit",
  "Celana Jeans",
  "Celana Chino",
  "Sepatu Sneakers",
  "Tas & Aksesoris",
  "Nike Air Max",
];

export interface SynonymDefinition {
  categories?: string[];
  terms?: string[];
  description?: string;
}

/**
 * Kamus Sinonim Pencarian (Bahasa Indonesia <-> Istilah Katalog Fashion Jovique)
 * Catatan presisi: `categories` hanya dipasang pada kata kunci payung kategori
 * agar pencarian spesifik (mis. "polo", "topi", "dompet", "kalung", "chino", "sneakers", "heels")
 * hanya menampilkan jenis barang yang benar-benar dicari pengguna.
 */
export const SYNONYM_MAP: Record<string, SynonymDefinition> = {
  // =========================================================================
  // 1. KAOS / TEE / POLO / ATASAN CASUAL
  // =========================================================================
  kaos: {
    categories: ["t-shirts-polos"],
    terms: ["kaos", "tee", "tshirt", "crewneck tee", "street tee", "graphic tee"],
    description: "Koleksi Kaos & T-Shirt",
  },
  "kaos pria": {
    categories: ["t-shirts-polos"],
    terms: ["kaos", "tee", "tshirt", "polo"],
  },
  "kaos polos": {
    terms: ["kaos polos", "polos esensial", "clean solid"],
    description: "Kaos Polos & Basic Tee",
  },
  polos: {
    terms: ["polos", "clean solid", "tanpa motif"],
  },
  "kaos grafis": {
    terms: ["graphic tee", "street tee", "typography", "sablon", "ilustrasi grafis"],
    description: "Kaos Grafis & Streetwear",
  },
  "kaos sablon": {
    terms: ["sablon", "graphic tee", "street tee", "typography"],
  },
  "kaos streetwear": {
    terms: ["streetwear", "street tee", "graphic tee"],
  },
  "kaos oversized": {
    terms: ["graphic tee", "street tee", "crewneck tee"],
    description: "Kaos Streetwear & Relaxed Jovique",
  },
  oblong: {
    terms: ["kaos", "tee", "tshirt", "berkerah bulat", "crewneck"],
  },
  tee: {
    terms: ["tee", "tshirt", "kaos"],
  },
  tshirt: {
    terms: ["tee", "tshirt", "kaos"],
  },
  "t-shirt": {
    terms: ["tee", "tshirt", "kaos"],
  },
  polo: {
    terms: ["polo", "poloshirt", "kaos polo", "pique"],
    description: "Kaos Polo Katun Pique",
  },
  "kaos polo": {
    terms: ["polo", "poloshirt", "kaos polo", "pique"],
    description: "Kaos Polo Katun Pique",
  },

  // =========================================================================
  // 2. KEMEJA / SHIRTS / FORMAL / OVERSHIRT
  // =========================================================================
  kemeja: {
    categories: ["shirts-flannels"],
    terms: ["kemeja", "shirt", "overshirt", "dress shirt", "button shirt", "snap shirt"],
    description: "Koleksi Kemeja Kasual & Formal",
  },
  "kemeja pria": {
    categories: ["shirts-flannels"],
    terms: ["kemeja", "shirt", "overshirt", "dress shirt"],
  },
  "kemeja formal": {
    terms: ["dress shirt", "kemeja formal", "formal poplin", "spread collar"],
    description: "Kemeja Formal & Kantor",
  },
  "kemeja kantor": {
    terms: ["dress shirt", "kemeja formal", "office wear", "tailored"],
  },
  "kemeja kasual": {
    terms: ["chambray", "ombre", "dip dye", "button shirt", "snap shirt", "kemeja kasual"],
  },
  "kemeja denim": {
    terms: ["chambray", "western snap shirt"],
    description: "Kemeja Chambray & Denim",
  },
  chambray: {
    terms: ["chambray"],
  },
  shirt: {
    categories: ["shirts-flannels"],
    terms: ["shirt", "overshirt", "kemeja"],
  },
  overshirt: {
    terms: ["overshirt", "kemeja luaran"],
  },

  // =========================================================================
  // 3. BAJU / PAKAIAN / ATASAN UMUM
  // =========================================================================
  baju: {
    categories: ["t-shirts-polos", "shirts-flannels", "jackets-outerwear"],
    terms: ["kaos", "kemeja", "tee", "shirt", "polo", "sweater", "overshirt", "jacket"],
    description: "Seluruh Koleksi Atasan & Busana",
  },
  pakaian: {
    categories: ["t-shirts-polos", "shirts-flannels", "jackets-outerwear", "pants-denim"],
    terms: ["kaos", "kemeja", "jaket", "sweater", "celana", "jeans", "chinos", "trousers"],
  },
  atasan: {
    categories: ["t-shirts-polos", "shirts-flannels", "jackets-outerwear"],
    terms: ["kaos", "kemeja", "tee", "shirt", "polo", "sweater", "overshirt"],
  },
  busana: {
    categories: ["t-shirts-polos", "shirts-flannels", "jackets-outerwear", "pants-denim"],
    terms: ["kaos", "kemeja", "jaket", "sweater", "celana"],
  },
  outfit: {
    terms: ["capsule set", "setelan", "beanie set"],
  },
  setelan: {
    terms: ["setelan", "capsule set", "set"],
  },

  // =========================================================================
  // 4. JAKET / OUTERWEAR / SWEATER / RAJUT
  // =========================================================================
  jaket: {
    terms: ["jaket", "jacket", "moto jacket", "biker"],
    description: "Koleksi Jaket & Biker Outerwear",
  },
  "jaket pria": {
    terms: ["jaket", "jacket", "moto jacket", "biker"],
  },
  "jaket kulit": {
    terms: ["leather moto jacket", "jaket biker kulit", "biker jacket"],
    description: "Jaket Biker Kulit Klasik",
  },
  "jaket biker": {
    terms: ["biker", "moto jacket", "leather moto jacket"],
  },
  jacket: {
    terms: ["jacket", "jaket", "moto jacket"],
  },
  outer: {
    categories: ["jackets-outerwear"],
    terms: ["overshirt", "luaran", "jacket", "jaket", "sweater"],
  },
  luaran: {
    categories: ["jackets-outerwear"],
    terms: ["luaran", "overshirt", "jacket", "jaket", "sweater"],
  },
  outerwear: {
    categories: ["jackets-outerwear"],
    terms: ["jacket", "jaket", "overshirt", "luaran", "sweater"],
    description: "Koleksi Jaket, Overshirt & Knitwear",
  },
  sweater: {
    terms: ["sweater", "pullover", "ribbed knit"],
    description: "Sweater Rajut Hangat",
  },
  rajut: {
    terms: ["rajut", "knit", "ribbed knit", "sweater"],
    description: "Koleksi Rajut & Knitwear",
  },
  knit: {
    terms: ["knit", "ribbed knit", "rajut", "sweater"],
  },
  knitwear: {
    terms: ["knit", "ribbed knit", "rajut", "sweater"],
  },

  // =========================================================================
  // 5. CELANA / PANTS / JEANS / DENIM / CHINO / CARGO / TROUSERS
  // =========================================================================
  celana: {
    categories: ["pants-denim"],
    terms: ["celana", "trousers", "jeans", "chinos", "chino", "cargo", "five pocket denim"],
    description: "Koleksi Celana, Jeans & Chino",
  },
  "celana panjang": {
    categories: ["pants-denim"],
    terms: ["celana", "trousers", "jeans", "chinos", "chino"],
  },
  bawahan: {
    categories: ["pants-denim"],
    terms: ["celana", "trousers", "jeans", "chinos"],
  },
  pants: {
    categories: ["pants-denim"],
    terms: ["pants", "trousers", "jeans", "chinos", "celana"],
  },
  "celana chino": {
    terms: ["celana chino panjang", "chinos", "chino", "celana chino"],
    description: "Celana Chino Slim-Tapered",
  },
  chino: {
    terms: ["chino", "chinos", "celana chino"],
    description: "Celana Chino Katun",
  },
  chinos: {
    terms: ["chino", "chinos", "celana chino"],
  },
  "celana kargo": {
    terms: ["cargo", "kargo", "celana denim kargo"],
    description: "Celana Kargo Utilitarian",
  },
  cargo: {
    terms: ["cargo", "kargo"],
    description: "Celana Kargo Utilitarian",
  },
  kargo: {
    terms: ["cargo", "kargo"],
  },
  "celana jeans": {
    terms: ["jeans", "celana jeans", "celana denim", "five pocket denim"],
    description: "Koleksi Celana Jeans & Denim",
  },
  "celana denim": {
    terms: ["jeans", "celana jeans", "celana denim", "five pocket denim"],
    description: "Koleksi Celana Denim",
  },
  jeans: {
    terms: ["jeans", "celana jeans", "five pocket denim"],
    description: "Celana Jeans Denim",
  },
  denim: {
    terms: ["denim", "jeans", "chambray"],
    description: "Koleksi Denim & Chambray",
  },
  "celana bahan": {
    terms: ["celana bahan", "trousers", "pleated"],
    description: "Celana Bahan Pleated Wide-Leg",
  },
  "celana formal": {
    terms: ["celana bahan", "trousers", "pleated"],
  },
  trousers: {
    terms: ["trousers", "pleated", "celana bahan"],
  },

  // =========================================================================
  // 6. SEPATU / SNEAKERS / HEELS / FOOTWEAR
  // =========================================================================
  sepatu: {
    categories: ["footwear-sandals"],
    terms: ["sepatu", "sneaker", "sneakers", "runner", "pumps", "stiletto", "air max"],
    description: "Koleksi Sepatu Sneakers & Heels",
  },
  "alas kaki": {
    categories: ["footwear-sandals"],
    terms: ["sepatu", "sneaker", "sneakers", "runner", "pumps", "stiletto"],
  },
  shoes: {
    categories: ["footwear-sandals"],
    terms: ["sepatu", "sneaker", "sneakers", "runner", "pumps", "stiletto"],
  },
  footwear: {
    categories: ["footwear-sandals"],
    terms: ["sepatu", "sneaker", "sneakers", "runner", "pumps", "stiletto"],
  },
  "sepatu pria": {
    terms: ["sneaker", "sneakers", "runner", "court sneaker", "air max"],
  },
  "sepatu sneakers": {
    terms: ["sneaker", "sneakers", "runner", "air max", "court sneaker"],
    description: "Koleksi Sepatu Sneakers & Runner",
  },
  sneakers: {
    terms: ["sneaker", "sneakers", "runner", "air max", "court sneaker"],
    description: "Sneakers Court & Lifestyle Runner",
  },
  sneaker: {
    terms: ["sneaker", "sneakers", "runner", "air max", "court sneaker"],
  },
  "sneakers pria": {
    terms: ["sneaker", "sneakers", "runner", "air max", "court sneaker"],
  },
  "nike air max": {
    terms: ["nike air max", "air max"],
    description: "Nike Air Max 1 Ultra",
  },
  heels: {
    terms: ["stiletto", "pumps", "high heels", "hak tinggi"],
    description: "Sepatu Stiletto High Heels",
  },
  "high heels": {
    terms: ["stiletto", "pumps", "high heels", "hak tinggi"],
    description: "Sepatu Stiletto High Heels",
  },
  "hak tinggi": {
    terms: ["stiletto", "pumps", "high heels", "hak tinggi"],
    description: "Sepatu Hak Tinggi Stiletto",
  },
  "sepatu hak": {
    terms: ["stiletto", "pumps", "high heels", "hak tinggi"],
  },
  stiletto: {
    terms: ["stiletto", "pumps", "hak tinggi"],
  },
  pumps: {
    terms: ["pumps", "stiletto", "hak tinggi"],
  },

  // =========================================================================
  // 7. TAS / BACKPACK / TOTE BAG
  // =========================================================================
  tas: {
    terms: ["tas", "backpack", "ransel", "tote", "shopper"],
    description: "Koleksi Tas Ransel & Tote Bag",
  },
  bag: {
    terms: ["bag", "backpack", "tote", "shopper", "tas"],
  },
  "tas ransel": {
    terms: ["tas ransel", "ransel", "backpack"],
    description: "Tas Ransel Laptop Komuter",
  },
  "tas punggung": {
    terms: ["tas ransel", "ransel", "backpack"],
  },
  "tas laptop": {
    terms: ["laptop backpack", "tas ransel", "backpack"],
  },
  ransel: {
    terms: ["ransel", "tas ransel", "backpack"],
    description: "Tas Ransel Harian",
  },
  backpack: {
    terms: ["backpack", "tas ransel", "ransel"],
    description: "Commuter Laptop Backpack",
  },
  "tote bag": {
    terms: ["tote", "shopper tote", "tas jinjing"],
    description: "Structured Gusseted Tote Bag",
  },
  totebag: {
    terms: ["tote", "shopper tote", "tas jinjing"],
  },
  "tas jinjing": {
    terms: ["tas jinjing", "tote", "shopper tote"],
    description: "Tas Jinjing Shopper",
  },
  tote: {
    terms: ["tote", "shopper tote", "tas jinjing"],
  },

  // =========================================================================
  // 8. TOPI / TRUCKER CAP / KUPLUK / BEANIE
  // =========================================================================
  topi: {
    terms: ["topi", "trucker cap", "cap"],
    description: "Topi Trucker Jovique",
  },
  "topi trucker": {
    terms: ["topi trucker", "trucker cap"],
    description: "Clean White Mesh Trucker Cap",
  },
  "topi baseball": {
    terms: ["topi", "trucker cap", "cap"],
  },
  "trucker cap": {
    terms: ["trucker cap", "topi trucker"],
  },
  cap: {
    terms: ["cap", "trucker cap", "topi"],
  },
  kupluk: {
    terms: ["kupluk", "beanie"],
    description: "Set Sweater & Kupluk Rajut",
  },
  beanie: {
    terms: ["beanie", "kupluk"],
    description: "Autumn Ribbed Knit Beanie Set",
  },

  // =========================================================================
  // 9. DOMPET / KALUNG / AKSESORIS
  // =========================================================================
  dompet: {
    terms: ["dompet", "wallet", "bifold"],
    description: "Dompet Lipat Kulit Full-Grain",
  },
  "dompet kulit": {
    terms: ["dompet", "leather bifold wallet", "kulit sapi"],
    description: "Dompet Kulit Sapi Asli",
  },
  "dompet lipat": {
    terms: ["dompet lipat", "bifold", "wallet"],
  },
  wallet: {
    terms: ["wallet", "bifold", "dompet"],
  },
  kalung: {
    terms: ["kalung", "necklace", "liontin", "medallion", "pendant"],
    description: "Kalung Rantai Liontin Artisan",
  },
  liontin: {
    terms: ["liontin", "medallion", "pendant", "necklace", "kalung"],
  },
  necklace: {
    terms: ["necklace", "kalung", "medallion", "pendant"],
  },
  aksesoris: {
    categories: ["accessories-headwear"],
    terms: ["cap", "topi", "backpack", "tote", "wallet", "dompet", "necklace", "kalung"],
    description: "Seluruh Aksesoris & Perlengkapan",
  },
  aksesori: {
    categories: ["accessories-headwear"],
    terms: ["cap", "topi", "backpack", "tote", "wallet", "dompet", "necklace", "kalung"],
  },
  "tas aksesoris": {
    categories: ["accessories-headwear"],
    terms: ["tas", "tote", "backpack", "ransel", "wallet", "dompet", "cap", "topi", "necklace", "kalung"],
    description: "Tas, Topi & Aksesoris",
  },

  // =========================================================================
  // 10. WARNA (COLOR SYNONYMS — Evaluated against primary product color)
  // =========================================================================
  hitam: { terms: ["hitam", "black", "charcoal"] },
  black: { terms: ["black", "hitam", "charcoal"] },
  putih: { terms: ["putih", "white"] },
  white: { terms: ["white", "putih"] },
  biru: { terms: ["biru", "blue", "indigo", "cobalt", "kobalt", "navy"] },
  blue: { terms: ["blue", "biru", "indigo", "cobalt", "navy"] },
  indigo: { terms: ["indigo"] },
  hijau: { terms: ["hijau", "green", "sage"] },
  green: { terms: ["green", "hijau", "sage"] },
  abu: { terms: ["abu", "grey", "gray", "charcoal"] },
  "abu-abu": { terms: ["abu", "grey", "gray", "charcoal"] },
  grey: { terms: ["grey", "gray", "abu"] },
  gray: { terms: ["grey", "gray", "abu"] },
  cokelat: { terms: ["cokelat", "brown", "tan", "kraft"] },
  coklat: { terms: ["cokelat", "brown", "tan", "kraft"] },
  brown: { terms: ["brown", "cokelat", "tan", "kraft"] },
  krem: { terms: ["krem", "beige", "sand", "khaki"] },
  beige: { terms: ["beige", "krem", "sand"] },
  khaki: { terms: ["khaki"] },
  oranye: { terms: ["oranye", "orange"] },
  orange: { terms: ["orange", "oranye"] },
  pastel: { terms: ["pastel", "lilac", "merah muda"] },
  pink: { terms: ["merah muda", "pink", "pastel"] },

  // =========================================================================
  // 11. MATERIAL / BAHAN
  // =========================================================================
  katun: { terms: ["katun", "cotton", "pique", "poplin", "chambray"] },
  cotton: { terms: ["cotton", "katun", "pique", "poplin", "chambray"] },
  kulit: { terms: ["kulit", "leather"] },
  leather: { terms: ["leather", "kulit"] },
  kanvas: { terms: ["kanvas", "canvas"] },
  canvas: { terms: ["canvas", "kanvas"] },
  korduroi: { terms: ["korduroi", "corduroy"] },
  corduroy: { terms: ["corduroy", "korduroi"] },
  suede: { terms: ["suede"] },
  satin: { terms: ["satin"] },
};

const COLOR_QUERY_KEYS = new Set([
  "hitam",
  "black",
  "putih",
  "white",
  "biru",
  "blue",
  "indigo",
  "hijau",
  "green",
  "abu",
  "abu-abu",
  "grey",
  "gray",
  "cokelat",
  "coklat",
  "brown",
  "krem",
  "beige",
  "khaki",
  "oranye",
  "orange",
  "pastel",
  "pink",
]);

/**
 * Membersihkan dan menormalisasi teks kata kunci publik
 */
export function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Menyatukan kata majemuk yang rawan bertabrakan makna bila dipisah tanda hubung
 * (contoh: "t-shirt" & "polo shirt" jangan sampai terdeteksi sebagai kemeja "shirt",
 * dan "semi-formal" jangan sampai terdeteksi sebagai "formal" murni).
 */
function prepareSearchText(raw: string): string {
  if (!raw) return "";
  return raw
    .toLowerCase()
    .replace(/\bt[\s-]+shirts?\b/g, "tshirt")
    .replace(/\bpolo\s+shirts?\b/g, "polo poloshirt")
    .replace(/\bsemi[\s-]+formal\b/g, "semiformal")
    .replace(/\blow[\s-]+top\b/g, "lowtop")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Menghapus penyebutan warna sekunder pada aksen kecil (sablon, kancing, motif mikro, sol karet)
 * agar pencarian warna (mis. "kaos putih", "kemeja putih", "sepatu putih") hanya mencocokkan
 * warna utama produk, bukan kaos hitam bersablon putih atau kemeja biru berkancing putih.
 */
function stripSecondaryColorAccents(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(
      /\bwith\s+(?:clean\s+|subtle\s+|bold\s+|polished\s+)?(?:white|black|silver|gold|brass)\s+(?:chest\s+lettering|micro[\s-]prints?|hardware|buttons?|eyelets?|screen\s+print)\b/gi,
      " "
    )
    .replace(
      /\b(?:sablon|ilustrasi|tipografi|motif(?:\s+mikro)?|kancing|sol(?:\s+karet)?|resleting|lubang\s+tali)[^.,]*?\b(?:putih|hitam|perak|emas|kuningan)\b/gi,
      " "
    );
}

function singularizeEnglishWord(word: string): string | null {
  if (
    word.length >= 4 &&
    word !== "heels" &&
    word.endsWith("s") &&
    !word.endsWith("ss") &&
    !word.endsWith("as") &&
    !word.endsWith("is") &&
    !word.endsWith("os") &&
    !word.endsWith("us")
  ) {
    return word.slice(0, -1);
  }
  return null;
}

function buildWordIndex(preparedText: string): {
  words: string[];
  wordSet: Set<string>;
} {
  const words = preparedText ? preparedText.split(" ").filter(Boolean) : [];
  const wordSet = new Set<string>();
  for (const w of words) {
    wordSet.add(w);
    const singular = singularizeEnglishWord(w);
    if (singular) wordSet.add(singular);
  }
  return { words, wordSet };
}

/**
 * Pencocokan kata utuh / frasa utuh (word-boundary) agar tidak terjadi false-positive
 * substring seperti "cap" -> "capsule", "bag" -> "baggy", "tan" -> "tampilan"/"tangan",
 * atau "shirt" -> "T-Shirts".
 */
function matchesWholeTerm(
  preparedText: string,
  wordSet: Set<string>,
  rawTerm: string
): boolean {
  const term = prepareSearchText(rawTerm);
  if (!term || !preparedText) return false;

  if (term.includes(" ")) {
    return ` ${preparedText} `.includes(` ${term} `);
  }

  if (wordSet.has(term)) return true;
  const singular = singularizeEnglishWord(term);
  if (singular && wordSet.has(singular)) return true;

  return false;
}

function matchesPrefixWord(words: string[], prefix: string): boolean {
  if (prefix.length < 4) return false;
  return words.some((w) => w.startsWith(prefix));
}

/**
 * Mencari produk secara presisi dengan evaluasi kata utuh (word-boundary),
 * pemetaan sinonim Bahasa Indonesia yang akurat, serta logika AND untuk multi-kata.
 */
export function searchProducts<T extends ProductWithDetails>(
  products: T[],
  query: string
): T[] {
  if (!query || !query.trim()) return products;

  const rawQuery = normalizeQuery(query);
  if (!rawQuery) return [];

  const preparedQuery = prepareSearchText(rawQuery);
  if (!preparedQuery) return [];

  const tokens = rawQuery.split(" ").filter((t) => t.length > 0);
  const directSynonym = SYNONYM_MAP[rawQuery];

  const scoredItems = products
    .map((prod) => {
      const namePrep = prepareSearchText(prod.name || "");
      const taglinePrep = prepareSearchText(prod.tagline || "");
      const descPrep = prepareSearchText(prod.description || "");
      const categorySlug = prod.category?.slug || "";

      const nameIdx = buildWordIndex(namePrep);
      const taglineIdx = buildWordIndex(taglinePrep);
      const descIdx = buildWordIndex(descPrep);

      // Teks khusus evaluasi warna utama (tanpa aksen sekunder seperti kancing/sol/sablon)
      const colorTaglineIdx = buildWordIndex(
        prepareSearchText(stripSecondaryColorAccents(prod.tagline || ""))
      );
      const colorDescIdx = buildWordIndex(
        prepareSearchText(stripSecondaryColorAccents(prod.description || ""))
      );
      const colorTaglinePrep = colorTaglineIdx.words.join(" ");
      const colorDescPrep = colorDescIdx.words.join(" ");

      const matchFieldScore = (term: string, isColor = false): number => {
        if (matchesWholeTerm(namePrep, nameIdx.wordSet, term)) return 100;
        if (isColor) {
          if (matchesWholeTerm(colorTaglinePrep, colorTaglineIdx.wordSet, term))
            return 55;
          if (matchesWholeTerm(colorDescPrep, colorDescIdx.wordSet, term))
            return 45;
          return 0;
        }
        if (matchesWholeTerm(taglinePrep, taglineIdx.wordSet, term)) return 55;
        if (matchesWholeTerm(descPrep, descIdx.wordSet, term)) return 40;
        return 0;
      };

      let score = 0;

      // 1. EXACT / PHRASE MATCH PADA JUDUL ATAU TEKS PRODUK
      const isColorPhrase = COLOR_QUERY_KEYS.has(rawQuery);
      if (namePrep === preparedQuery) {
        score += 300;
      } else {
        const directTextScore = matchFieldScore(rawQuery, isColorPhrase);
        if (directTextScore > 0) {
          score += directTextScore * 2;
        }
      }

      // 2. EVALUASI FRASA LANGSUNG DI SYNONYM_MAP (mis. "kaos polos", "tas aksesoris", "celana chino")
      let directPhraseMatched = false;
      if (directSynonym) {
        if (directSynonym.categories?.includes(categorySlug)) {
          score += 120;
          directPhraseMatched = true;
        }
        let bestTermScore = 0;
        for (const term of directSynonym.terms || []) {
          const ts = matchFieldScore(term, isColorPhrase);
          if (ts > bestTermScore) bestTermScore = ts;
        }
        if (bestTermScore > 0) {
          score += bestTermScore + 40;
          directPhraseMatched = true;
        }

        // Jika frasa spesifik di kamus tidak cocok sama sekali pada produk ini, produk langsung gugur
        if (!directPhraseMatched && score === 0) {
          return { product: prod, score: 0 };
        }
      }

      // 3. EVALUASI TOKEN-BY-TOKEN (WAJIB COCOK SEMUA TOKEN / LOGIKA AND)
      // Dilewati bila kueri multi-kata sudah tervalidasi sebagai satu kesatuan frasa kamus (contoh: "alas kaki", "tas aksesoris")
      if (!directPhraseMatched) {
        let matchedTokens = 0;

        for (const token of tokens) {
          let tokenBestScore = 0;
          const isColorToken = COLOR_QUERY_KEYS.has(token);
          const tokenSyn = SYNONYM_MAP[token];

          // a. Cek kata langsung pada teks produk
          const directTokenScore = matchFieldScore(token, isColorToken);
          if (directTokenScore > tokenBestScore) {
            tokenBestScore = directTokenScore;
          }

          // b. Cek sinonim untuk token
          if (tokenSyn) {
            if (tokenSyn.categories?.includes(categorySlug)) {
              if (80 > tokenBestScore) tokenBestScore = 80;
            }
            for (const term of tokenSyn.terms || []) {
              const synScore = matchFieldScore(term, isColorToken);
              if (synScore > tokenBestScore) tokenBestScore = synScore;
            }
          } else if (tokenBestScore === 0 && token.length >= 4) {
            // c. Fallback prefix untuk live-typing kata non-sinonim (>= 4 huruf, mis. "chambr" -> "chambray")
            if (matchesPrefixWord(nameIdx.words, token)) {
              tokenBestScore = 65;
            } else if (
              matchesPrefixWord(taglineIdx.words, token) ||
              matchesPrefixWord(descIdx.words, token)
            ) {
              tokenBestScore = 30;
            }
          }

          if (tokenBestScore > 0) {
            matchedTokens++;
            score += tokenBestScore;
          }
        }

        // Wajib cocok SELURUH kata yang diketik pengguna (mis. "kaos hitam" harus kaos DAN hitam)
        if (matchedTokens < tokens.length) {
          return { product: prod, score: 0 };
        }

        if (tokens.length > 1) {
          score += 80;
        }
      }

      // Prioritaskan produk yang berada di kategori utama kueri jika skor teks berimbang
      if (score > 0 && categorySlug === "pants-denim" && /\b(?:celana|chino|chinos|jeans|denim|trousers|cargo|kargo)\b/.test(rawQuery)) {
        score += 25;
      }

      return { product: prod, score };
    })
    .filter((item) => item.score > 0);

  scoredItems.sort((a, b) => b.score - a.score);

  return scoredItems.map((item) => item.product);
}

export interface SearchSuggestion {
  text: string;
  type: "keyword" | "product" | "category";
  subtitle?: string;
  slug?: string;
}

/**
 * Menghasilkan rekomendasi kata kunci dan produk secara langsung (live suggestions)
 */
export function getSearchSuggestions(
  query: string,
  products: ProductWithDetails[],
  limit = 6
): SearchSuggestion[] {
  const cleanQ = normalizeQuery(query);
  if (!cleanQ) {
    return DEFAULT_TRENDING_KEYWORDS.slice(0, limit).map((kw) => ({
      text: kw,
      type: "keyword",
      subtitle:
        SYNONYM_MAP[normalizeQuery(kw)]?.description || "Koleksi Tren Jovique",
    }));
  }

  const suggestions: SearchSuggestion[] = [];

  for (const [key, val] of Object.entries(SYNONYM_MAP)) {
    if (key.includes(cleanQ) && val.description) {
      if (
        !suggestions.some(
          (s) => s.subtitle && s.subtitle === val.description
        )
      ) {
        suggestions.push({
          text: key.charAt(0).toUpperCase() + key.slice(1),
          type: "keyword",
          subtitle: val.description,
        });
      }
    }
  }

  const matchedProducts = searchProducts(products, cleanQ);
  for (const prod of matchedProducts) {
    if (suggestions.length >= limit) break;
    if (
      !suggestions.some((s) => s.text.toLowerCase() === prod.name.toLowerCase())
    ) {
      suggestions.push({
        text: prod.name,
        type: "product",
        subtitle: prod.category?.name || prod.tagline || "Koleksi Jovique",
        slug: prod.slug,
      });
    }
  }

  return suggestions.slice(0, limit);
}

/**
 * Membersihkan istilah pencarian agar aman dari wildcard ILIKE (`%`, `_`)
 * maupun karakter kontrol filter PostgREST (`,`, `(`, `)`, `.`, `*`, `\`).
 */
export function sanitizePostgrestSearchTerm(term: string): string {
  return term
    .replace(/[%_,().*\\:"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Menghasilkan daftar istilah untuk klausa `or` SQL pada Supabase jika dipanggil dari server
 */
export function getSearchSqlTerms(query: string): string[] {
  const clean = normalizeQuery(query);
  if (!clean) return [];

  const terms = new Set<string>();
  const addSafe = (raw: string) => {
    const safe = sanitizePostgrestSearchTerm(raw);
    if (safe) terms.add(safe);
  };

  addSafe(clean);

  const tokens = clean.split(" ").filter(Boolean);
  tokens.forEach((t) => addSafe(t));

  const syn = SYNONYM_MAP[clean];
  if (syn?.terms) {
    syn.terms.forEach((t) => addSafe(t));
  }

  tokens.forEach((t) => {
    const tSyn = SYNONYM_MAP[t];
    if (tSyn?.terms) {
      tSyn.terms.forEach((term) => addSafe(term));
    }
  });

  return Array.from(terms).slice(0, 8);
}

/**
 * Menentukan apakah perubahan `?q=` dari URL boleh menimpa nilai teks pada SearchBar.
 * Mencegah bug teks hilang/ter-reset saat pengguna sedang mengetik akibat update URL internal
 * yang selesai terlambat (asynchronous transition), namun tetap mengizinkan sinkronisasi
 * dari navigasi eksternal (misal pencarian dari Navbar atau tombol Back/Forward browser).
 */
export function shouldSyncSearchInputFromUrl(params: {
  urlQuery: string;
  currentInput: string;
  selfDispatchedQueries: Map<string, number>;
  hasPendingDebounce: boolean;
  now?: number;
}): boolean {
  const {
    urlQuery,
    currentInput,
    selfDispatchedQueries,
    hasPendingDebounce,
    now = Date.now(),
  } = params;

  for (const [key, expiresAt] of selfDispatchedQueries.entries()) {
    if (expiresAt <= now) {
      selfDispatchedQueries.delete(key);
    }
  }

  const expiry = selfDispatchedQueries.get(urlQuery);
  if (expiry !== undefined && expiry > now) {
    selfDispatchedQueries.delete(urlQuery);
    return false;
  }

  if (hasPendingDebounce) {
    return false;
  }

  return currentInput.trim() !== urlQuery;
}
