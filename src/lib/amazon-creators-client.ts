import { AMAZON_TAG_ES, type AmazonProductRecommendation } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonProductVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonCreatorsBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: "ES";
  partnerTag?: string;
}

export interface AmazonCreatorsBundleResponse {
  ok: boolean;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonProductVariation[];
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;

const resolvedCache = new Map<
  string,
  { expiresAt: number; data: AmazonCreatorsBundleResponse }
>();
const inFlightRequests = new Map<
  string,
  Promise<AmazonCreatorsBundleResponse>
>();

const EMPTY_BUNDLE: AmazonCreatorsBundleResponse = {
  ok: false,
  live: false,
  items: {},
  searches: {},
  dimensions: [],
  variations: [],
};

function normalizeBundleKey(req: AmazonCreatorsBundleRequest): {
  key: string;
  asins: string[];
  searchQueries: string[];
  variationAsin: string;
  country: "ES";
  partnerTag: string;
} {
  const country: "ES" = "ES";
  const partnerTag = (req.partnerTag || AMAZON_TAG_ES).trim().toLowerCase();
  const asins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => a.trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);

  const searchQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => q.trim())
        .filter(Boolean)
    )
  )
    .sort()
    .slice(0, 6);

  const rawVar = (req.variationAsin || "").trim().toUpperCase();
  const variationAsin = ASIN_RE.test(rawVar) ? rawVar : "";

  const key = JSON.stringify({
    country,
    partnerTag,
    asins,
    searchQueries,
    variationAsin,
  });

  return { key, asins, searchQueries, variationAsin, country, partnerTag };
}

/**
 * Cliente deduplicado para la Edge Function `amazon-products` (Amazon Creators API ES).
 * Soporta `asins` (GetItems), `search_queries` (SearchItems) y `variation_asin` (GetVariations).
 */
export async function fetchAmazonCreatorsBundle(
  req: AmazonCreatorsBundleRequest
): Promise<AmazonCreatorsBundleResponse> {
  if (typeof window === "undefined") {
    return EMPTY_BUNDLE;
  }

  const { key, asins, searchQueries, variationAsin, country, partnerTag } =
    normalizeBundleKey(req);

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return EMPTY_BUNDLE;
  }

  const cached = resolvedCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const existing = inFlightRequests.get(key);
  if (existing) {
    return existing;
  }

  const promise = (async (): Promise<AmazonCreatorsBundleResponse> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country,
          partner_tag: partnerTag,
          asins,
          search_queries: searchQueries,
          variation_asin: variationAsin || undefined,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        return EMPTY_BUNDLE;
      }

      const data = await res.json();
      const normalized: AmazonCreatorsBundleResponse = {
        ok: Boolean(data?.ok),
        live: Boolean(data?.live),
        reason: typeof data?.reason === "string" ? data.reason : undefined,
        items:
          data?.items && typeof data.items === "object" ? data.items : {},
        searches:
          data?.searches && typeof data.searches === "object"
            ? data.searches
            : {},
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };

      if (normalized.ok) {
        resolvedCache.set(key, {
          expiresAt: Date.now() + CACHE_TTL_MS,
          data: normalized,
        });
      }
      return normalized;
    } catch {
      return EMPTY_BUNDLE;
    } finally {
      clearTimeout(timer);
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, promise);
  return promise;
}

/**
 * Resuelve el ítem en vivo y alternativas en stock para un producto del catálogo
 * usando tanto `items` (GetItems por asinES) como `searches` (SearchItems por queryES).
 */
export function resolveLiveProductFromBundle(
  product: AmazonProductRecommendation,
  bundle: AmazonCreatorsBundleResponse | null
): {
  liveItem: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
} {
  if (!bundle || !bundle.live) {
    return { liveItem: null, alternatives: [] };
  }

  const asinKey = product.asinES?.trim().toUpperCase();
  const byAsin = asinKey ? bundle.items[asinKey] || null : null;
  const searchResults = bundle.searches[product.queryES.trim()] || [];

  const liveItem = byAsin || searchResults[0] || null;
  const excludeAsin = liveItem?.asin || asinKey || "";

  const alternatives = searchResults
    .filter(
      (item) =>
        item &&
        item.in_stock &&
        !item.is_out_of_stock &&
        item.asin !== excludeAsin
    )
    .slice(0, 2);

  return { liveItem, alternatives };
}

/**
 * Formatea una fecha ISO de consulta en horario local español para el pie legal de Amazon.
 */
export function formatAmazonTimestamp(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
