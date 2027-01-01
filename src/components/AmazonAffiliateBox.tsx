"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AmazonProductRecommendation,
  AmazonStoreRegion,
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  formatAmazonTimestamp,
  resolveLiveProductFromBundle,
  type AmazonCreatorsBundleResponse,
  type AmazonLiveProduct,
  type AmazonProductVariation,
} from "@/lib/amazon-creators-client";
import { trackClick } from "@/lib/client-constants";

interface AmazonAffiliateBoxProps {
  variant: "verdict" | "vs" | "inline" | "showcase" | "sidebar";
  sectionTitle: string;
  sectionSubtitle: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
  vsCompetitor?: AmazonProductRecommendation;
  source?: string;
}

function CategoryIcon({
  type,
  size = "md",
}: {
  type: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const boxCls =
    size === "sm"
      ? "h-10 w-10 rounded-lg"
      : size === "lg"
      ? "h-16 w-16 rounded-2xl"
      : "h-12 w-12 rounded-xl";
  const iconCls =
    size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  if (type === "grinder") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-amber-500/15 text-amber-900 border border-amber-300/60`}
      >
        <svg
          className={iconCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 3h12l-2 7H8L6 3zM8 10h8v10a1 1 0 01-1 1H9a1 1 0 01-1-1V10zM12 14v3"
          />
        </svg>
      </div>
    );
  }
  if (type === "frother") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-orange-500/15 text-orange-800 border border-orange-300/60`}
      >
        <svg
          className={iconCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 5h10v10a5 5 0 01-10 0V5zM17 8h2a2 2 0 012 2v2a2 2 0 01-2 2h-2"
          />
        </svg>
      </div>
    );
  }
  if (type === "scale") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-emerald-500/15 text-emerald-800 border border-emerald-300/60`}
      >
        <svg
          className={iconCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <rect x="4" y="6" width="16" height="14" rx="2" />
          <circle cx="12" cy="13" r="3.5" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 13l1.5-1.5"
          />
        </svg>
      </div>
    );
  }
  if (type.startsWith("accessory")) {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-stone-500/15 text-stone-800 border border-stone-300/60`}
      >
        <svg
          className={iconCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="10" cy="12" r="5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12h6" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`flex ${boxCls} shrink-0 items-center justify-center bg-[#1e1510] text-[#e5a93c] border border-[#c87d32]/40 shadow-2xs`}
    >
      <svg
        className={iconCls}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <circle cx="12" cy="8" r="2.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15h6M12 15v3" />
      </svg>
    </div>
  );
}

function ProductPhoto({
  imageUrl,
  alt,
  categoryType,
  boxClassName = "h-24 w-24",
  iconSize = "md",
}: {
  imageUrl?: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  boxClassName?: string;
  iconSize?: "sm" | "md" | "lg";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const validSrc = imageUrl && failedSrc !== imageUrl ? imageUrl : null;

  if (!validSrc) {
    return <CategoryIcon type={categoryType} size={iconSize} />;
  }

  return (
    <div
      className={`flex ${boxClassName} shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xs`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={validSrc}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-contain"
        onError={() => setFailedSrc(validSrc)}
      />
    </div>
  );
}

interface ResolvedDisplay {
  url: string;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  fetchedAt: string | null;
  alternatives: AmazonLiveProduct[];
}

function LivePriceAndStock({
  display,
  region,
  theme = "light",
  compact = false,
  onAltClick,
}: {
  display: ResolvedDisplay;
  region: AmazonStoreRegion;
  theme?: "light" | "dark";
  compact?: boolean;
  onAltClick?: (alt: AmazonLiveProduct) => void;
}) {
  if (region !== "ES") return null;

  const hasPrice = Boolean(display.priceDisplay);
  const hasStockInfo = display.inStock || display.isOutOfStock;
  if (!hasPrice && !hasStockInfo) return null;

  const hasDiscount =
    hasPrice &&
    typeof display.savingsPercentage === "number" &&
    display.savingsPercentage > 0;
  const showListPrice =
    hasPrice &&
    Boolean(display.listPriceDisplay) &&
    display.listPriceDisplay !== display.priceDisplay;

  return (
    <div className={compact ? "mt-2 space-y-1.5" : "mt-3 space-y-2"}>
      <div className="flex flex-wrap items-center gap-2">
        {hasPrice && (
          <span
            className={`font-display font-extrabold ${
              compact ? "text-base" : "text-xl"
            } ${theme === "dark" ? "text-white" : "text-slate-950"}`}
          >
            {display.priceDisplay}
          </span>
        )}
        {showListPrice && (
          <span
            className={`text-xs line-through ${
              theme === "dark" ? "text-white/50" : "text-slate-400"
            }`}
          >
            {display.listPriceDisplay}
          </span>
        )}
        {hasDiscount && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
              theme === "dark"
                ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/40"
                : "bg-emerald-100 text-emerald-800 border border-emerald-300/70"
            }`}
          >
            -{display.savingsPercentage}%
          </span>
        )}
        {display.isOutOfStock ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
              theme === "dark"
                ? "bg-amber-400/20 text-amber-200 border border-amber-400/40"
                : "bg-amber-100 text-amber-900 border border-amber-300"
            }`}
          >
            ⚠ Temporalmente sin stock
          </span>
        ) : display.inStock ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
              theme === "dark"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            ✓ En stock
          </span>
        ) : null}
      </div>

      {display.isOutOfStock && display.alternatives.length > 0 && !compact && (
        <div
          className={`rounded-xl border p-2.5 text-xs ${
            theme === "dark"
              ? "border-amber-400/35 bg-amber-500/10 text-amber-100"
              : "border-amber-300 bg-amber-50/90 text-amber-950"
          }`}
        >
          <p className="font-extrabold text-[11px] mb-1.5">
            Alternativas disponibles en stock en Amazon.es:
          </p>
          <div className="space-y-1.5">
            {display.alternatives.map((alt) => {
              const altUrl =
                alt.detail_page_url ||
                `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
              const altImg = alt.image_medium_url || alt.image_large_url;
              return (
                <a
                  key={alt.asin}
                  href={altUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => onAltClick?.(alt)}
                  className={`flex items-center gap-2 rounded-lg p-1.5 transition ${
                    theme === "dark"
                      ? "bg-white/10 hover:bg-white/20 text-white"
                      : "bg-white hover:bg-amber-100/60 text-slate-900 border border-amber-200/70"
                  }`}
                >
                  {altImg && (
                    <div className="h-9 w-9 shrink-0 rounded-md bg-white p-0.5 flex items-center justify-center overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={altImg}
                        alt={alt.title || alt.asin}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-[11px]">
                      {alt.title || alt.asin}
                    </p>
                    <p
                      className={`text-[10px] font-semibold ${
                        theme === "dark" ? "text-emerald-300" : "text-emerald-700"
                      }`}
                    >
                      ✓ En stock{alt.price_display ? ` · ${alt.price_display}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-extrabold">↗</span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function VariationSelector({
  variations,
  dimensions,
  selectedAsin,
  onSelect,
  theme = "light",
}: {
  variations: AmazonProductVariation[];
  dimensions: string[];
  selectedAsin: string | null;
  onSelect: (v: AmazonProductVariation) => void;
  theme?: "light" | "dark";
}) {
  if (variations.length <= 1) return null;

  const dimLabel =
    dimensions.length > 0
      ? dimensions.join(" / ")
      : "Versiones / Colores / Medidas";

  return (
    <div className="mt-4">
      <p
        className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
          theme === "dark" ? "text-amber-300/90" : "text-slate-600"
        }`}
      >
        {dimLabel} en Amazon.es:
      </p>
      <div className="flex flex-wrap gap-1.5">
        {variations.slice(0, 6).map((v) => {
          const isSelected = selectedAsin === v.asin;
          return (
            <button
              key={v.asin}
              type="button"
              onClick={() => onSelect(v)}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                isSelected
                  ? "border-amber-500 bg-amber-500 text-slate-950 shadow-2xs"
                  : theme === "dark"
                  ? "border-white/20 bg-white/10 text-white/90 hover:border-amber-400/70"
                  : "border-slate-200 bg-white text-slate-800 hover:border-amber-400"
              } ${v.is_out_of_stock ? "opacity-65" : ""}`}
            >
              <span>{v.label}</span>
              {v.price_display && (
                <span className="ml-1.5 opacity-85">· {v.price_display}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ViewModeToggle({
  viewMode,
  onChange,
  theme = "light",
}: {
  viewMode: "cards" | "table";
  onChange: (next: "cards" | "table") => void;
  theme?: "light" | "dark";
}) {
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-xl p-1 text-xs border ${
        theme === "dark"
          ? "bg-white/10 border-white/15"
          : "bg-white border-[var(--line)]"
      }`}
    >
      <button
        type="button"
        onClick={() => onChange("cards")}
        className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
          viewMode === "cards"
            ? theme === "dark"
              ? "bg-amber-400 text-slate-950"
              : "bg-[#1e1510] text-white"
            : theme === "dark"
            ? "text-white/75 hover:text-white"
            : "text-slate-600 hover:text-slate-950"
        }`}
      >
        🗂️ Tarjetas
      </button>
      <button
        type="button"
        onClick={() => onChange("table")}
        className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
          viewMode === "table"
            ? theme === "dark"
              ? "bg-amber-400 text-slate-950"
              : "bg-[#1e1510] text-white"
            : theme === "dark"
            ? "text-white/75 hover:text-white"
            : "text-slate-600 hover:text-slate-950"
        }`}
      >
        📊 Tabla Comparativa
      </button>
    </div>
  );
}

function ComparisonTable({
  items,
  getDisplay,
  region,
  shortStore,
  theme = "light",
  onAmazonClick,
}: {
  items: AmazonProductRecommendation[];
  getDisplay: (prod: AmazonProductRecommendation, isPrimary: boolean) => ResolvedDisplay;
  region: AmazonStoreRegion;
  shortStore: string;
  theme?: "light" | "dark";
  onAmazonClick: (prod: AmazonProductRecommendation, pos: string, urlOverride?: string) => void;
}) {
  const isDark = theme === "dark";
  return (
    <div
      className={`mt-5 overflow-x-auto rounded-2xl border ${
        isDark
          ? "border-white/15 bg-white/[0.04]"
          : "border-[var(--line)] bg-white"
      }`}
    >
      <table className="w-full min-w-[680px] border-collapse text-left text-xs">
        <thead>
          <tr
            className={`border-b font-display text-[11px] uppercase tracking-wider ${
              isDark
                ? "border-white/15 bg-white/10 text-amber-300"
                : "border-[var(--line)] bg-fxsky text-fxink"
            }`}
          >
            <th className="p-3.5">Producto</th>
            <th className="p-3.5">Especificaciones</th>
            <th className="p-3.5">Precio / Oferta</th>
            <th className="p-3.5">Stock</th>
            <th className="p-3.5 text-right">Acción</th>
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isDark ? "divide-white/10 text-white/90" : "divide-[var(--line)] text-fxink"
          }`}
        >
          {items.map((prod, idx) => {
            const disp = getDisplay(prod, idx === 0);
            const showLivePrice = region === "ES" && Boolean(disp.priceDisplay);
            const hasDiscount =
              showLivePrice &&
              typeof disp.savingsPercentage === "number" &&
              disp.savingsPercentage > 0;

            return (
              <tr
                key={prod.id + idx}
                className={isDark ? "hover:bg-white/[0.04]" : "hover:bg-amber-50/40"}
              >
                <td className="p-3.5 align-top">
                  <div className="flex items-start gap-3">
                    <ProductPhoto
                      imageUrl={disp.imageUrl}
                      alt={prod.title}
                      categoryType={prod.categoryType}
                      boxClassName="h-16 w-16"
                      iconSize="sm"
                    />
                    <div className="min-w-0 max-w-[240px]">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isDark
                            ? "bg-amber-400/20 text-amber-300"
                            : "bg-amber-500/20 text-amber-950"
                        }`}
                      >
                        {prod.badge}
                      </span>
                      <p className="mt-1 font-display text-xs font-extrabold leading-snug">
                        {prod.title}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3.5 align-top">
                  {prod.specs ? (
                    <dl className="space-y-1 text-[11px]">
                      <div>
                        <span className={isDark ? "text-white/60" : "text-[var(--muted)]"}>
                          Ancho:{" "}
                        </span>
                        <strong className="font-bold">{prod.specs.width}</strong>
                      </div>
                      <div>
                        <span className={isDark ? "text-white/60" : "text-[var(--muted)]"}>
                          Portafiltro:{" "}
                        </span>
                        <strong className="font-bold">{prod.specs.portafilter}</strong>
                      </div>
                      <div>
                        <span className={isDark ? "text-white/60" : "text-[var(--muted)]"}>
                          Calentamiento:{" "}
                        </span>
                        <strong className="font-bold">{prod.specs.heating}</strong>
                      </div>
                      <div>
                        <span className={isDark ? "text-white/60" : "text-[var(--muted)]"}>
                          Presión:{" "}
                        </span>
                        <strong className="font-bold">{prod.specs.pressure}</strong>
                      </div>
                    </dl>
                  ) : (
                    <ul className="space-y-1 text-[11px] max-w-[220px]">
                      {prod.features.slice(0, 2).map((f, i) => (
                        <li key={i} className="line-clamp-2">
                          • {f}
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td className="p-3.5 align-top whitespace-nowrap">
                  {showLivePrice ? (
                    <div className="space-y-1">
                      <p className="font-display text-sm font-extrabold">
                        {disp.priceDisplay}
                      </p>
                      {disp.listPriceDisplay &&
                        disp.listPriceDisplay !== disp.priceDisplay && (
                          <p
                            className={`text-[11px] line-through ${
                              isDark ? "text-white/50" : "text-slate-400"
                            }`}
                          >
                            {disp.listPriceDisplay}
                          </p>
                        )}
                      {hasDiscount && (
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            isDark
                              ? "bg-emerald-400/20 text-emerald-300"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          -{disp.savingsPercentage}%
                        </span>
                      )}
                    </div>
                  ) : (
                    <span
                      className={`text-[11px] font-semibold ${
                        isDark ? "text-white/65" : "text-slate-500"
                      }`}
                    >
                      Ver en {shortStore}
                    </span>
                  )}
                </td>
                <td className="p-3.5 align-top whitespace-nowrap">
                  {region === "ES" && disp.isOutOfStock ? (
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isDark
                          ? "bg-amber-400/20 text-amber-200"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      ⚠ Sin stock
                    </span>
                  ) : region === "ES" && disp.inStock ? (
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isDark
                          ? "bg-emerald-400/20 text-emerald-300"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      ✓ En stock
                    </span>
                  ) : (
                    <span
                      className={`text-[11px] ${
                        isDark ? "text-white/60" : "text-slate-500"
                      }`}
                    >
                      Disponible
                    </span>
                  )}
                </td>
                <td className="p-3.5 align-top text-right whitespace-nowrap">
                  <a
                    href={disp.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => onAmazonClick(prod, `table-${idx}`, disp.url)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:from-amber-300 hover:to-amber-400"
                  >
                    <span>Ver en {shortStore}</span>
                    <span aria-hidden>↗</span>
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
  vsCompetitor,
  source = "article",
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonCreatorsBundleResponse | null>(null);
  const [variations, setVariations] = useState<AmazonProductVariation[]>([]);
  const [variationDimensions, setVariationDimensions] = useState<string[]>([]);
  const [selectedVariation, setSelectedVariation] =
    useState<AmazonProductVariation | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const primaryProduct = products[0];
  const rivalProduct = vsCompetitor || products[1];

  const trackedProducts = useMemo(() => {
    const list: AmazonProductRecommendation[] = [...products];
    if (vsCompetitor && !list.some((p) => p.id === vsCompetitor.id)) {
      list.push(vsCompetitor);
    }
    return list;
  }, [products, vsCompetitor]);

  const productFetchKey = useMemo(
    () =>
      trackedProducts
        .map((p) => `${p.id}:${p.asinES || ""}:${p.queryES}`)
        .join("|"),
    [trackedProducts]
  );

  // Fetch Amazon Creators API ES live bundle (GetItems + SearchItems + GetVariations)
  useEffect(() => {
    if (region !== "ES") {
      setBundle(null);
      setVariations([]);
      setVariationDimensions([]);
      setSelectedVariation(null);
      return;
    }

    let cancelled = false;

    const asins = trackedProducts
      .map((p) => p.asinES?.trim().toUpperCase())
      .filter((a): a is string => Boolean(a));

    const searchQueries = trackedProducts
      .filter((p) => !p.asinES)
      .map((p) => p.queryES.trim())
      .filter(Boolean);

    const initialVariationAsin = primaryProduct.asinES?.trim().toUpperCase();

    fetchAmazonCreatorsBundle({
      asins,
      searchQueries,
      variationAsin: initialVariationAsin,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then(async (res) => {
      if (cancelled) return;
      let mergedRes = res;

      // If any product resolved via ASIN is out of stock and we haven't searched alternatives yet, fetch via SearchItems
      const oosSearchQueries: string[] = [];
      for (const p of trackedProducts) {
        if (p.asinES) {
          const item = res.items[p.asinES.trim().toUpperCase()];
          if (item?.is_out_of_stock && !res.searches[p.queryES.trim()]) {
            oosSearchQueries.push(p.queryES.trim());
          }
        }
      }

      // Resolve primary ASIN from search results for GetVariations if not already loaded
      const primaryResolved = resolveLiveProductFromBundle(primaryProduct, res);
      const discoveredVarAsin =
        !initialVariationAsin && primaryResolved.liveItem?.asin
          ? primaryResolved.liveItem.asin
          : undefined;

      if (oosSearchQueries.length > 0 || discoveredVarAsin) {
        const extra = await fetchAmazonCreatorsBundle({
          searchQueries: oosSearchQueries,
          variationAsin: discoveredVarAsin,
          country: "ES",
          partnerTag: AMAZON_TAG_ES,
        });
        if (cancelled) return;
        mergedRes = {
          ok: res.ok || extra.ok,
          live: res.live || extra.live,
          reason: res.reason || extra.reason,
          items: { ...res.items, ...extra.items },
          searches: { ...res.searches, ...extra.searches },
          dimensions:
            extra.dimensions.length > 0 ? extra.dimensions : res.dimensions,
          variations:
            extra.variations.length > 0 ? extra.variations : res.variations,
        };
      }

      setBundle(mergedRes);
      setVariations(mergedRes.variations);
      setVariationDimensions(mergedRes.dimensions);
      setSelectedVariation(null);
    });

    return () => {
      cancelled = true;
    };
  }, [region, productFetchKey, primaryProduct, trackedProducts]);

  const changeRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    try {
      window.localStorage.setItem("cc_amazon_region_v2", next);
    } catch {
      // ignore
    }
  };

  const storeName =
    region === "US" ? "Amazon.com (EE. UU.)" : "Amazon.es (España)";
  const shortStore = region === "US" ? "Amazon.com" : "Amazon.es";
  const activeTag = region === "US" ? AMAZON_TAG_US : AMAZON_TAG_ES;

  const getProductDisplay = (
    prod: AmazonProductRecommendation,
    applyPrimaryVariation = false
  ): ResolvedDisplay => {
    const fallbackUrl = buildAmazonUrl(prod, region);
    if (region !== "ES" || !bundle || !bundle.live) {
      return {
        url: fallbackUrl,
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        fetchedAt: null,
        alternatives: [],
      };
    }

    const { liveItem, alternatives } = resolveLiveProductFromBundle(
      prod,
      bundle
    );

    if (applyPrimaryVariation && selectedVariation) {
      return {
        url: selectedVariation.detail_page_url || liveItem?.detail_page_url || fallbackUrl,
        imageUrl:
          selectedVariation.image_url ||
          liveItem?.image_large_url ||
          liveItem?.image_medium_url ||
          null,
        priceDisplay: selectedVariation.price_display || null,
        listPriceDisplay: selectedVariation.list_price_display || null,
        savingsPercentage: selectedVariation.savings_percentage ?? null,
        inStock: selectedVariation.in_stock,
        isOutOfStock: selectedVariation.is_out_of_stock,
        fetchedAt: liveItem?.fetched_at || null,
        alternatives,
      };
    }

    if (!liveItem) {
      return {
        url: fallbackUrl,
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        fetchedAt: null,
        alternatives,
      };
    }

    return {
      url: liveItem.detail_page_url || fallbackUrl,
      imageUrl: liveItem.image_large_url || liveItem.image_medium_url || null,
      priceDisplay: liveItem.price_display || null,
      listPriceDisplay: liveItem.list_price_display || null,
      savingsPercentage: liveItem.savings_percentage ?? null,
      inStock: liveItem.in_stock,
      isOutOfStock: liveItem.is_out_of_stock,
      fetchedAt: liveItem.fetched_at || null,
      alternatives,
    };
  };

  const latestUpdatedLabel = useMemo(() => {
    if (region !== "ES" || !bundle || !bundle.live) return null;
    const timestamps: string[] = [];
    for (const p of trackedProducts) {
      const { liveItem } = resolveLiveProductFromBundle(p, bundle);
      if (liveItem?.price_display && liveItem.fetched_at) {
        timestamps.push(liveItem.fetched_at);
      }
    }
    if (timestamps.length === 0) return null;
    timestamps.sort();
    return formatAmazonTimestamp(timestamps[timestamps.length - 1]);
  }, [region, bundle, trackedProducts]);

  const onAmazonClick = (
    prod: AmazonProductRecommendation,
    pos: string,
    urlOverride?: string
  ) => {
    const url = urlOverride || buildAmazonUrl(prod, region);
    trackClick(`${source}-${variant}-${pos}`, {
      article_slug: prod.id,
      article_title: prod.title,
      category: "amazon",
      target_url: url,
    });
  };

  const onAltAmazonClick = (alt: AmazonLiveProduct, pos: string) => {
    const url =
      alt.detail_page_url ||
      `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
    trackClick(`${source}-${variant}-${pos}-alt`, {
      article_slug: alt.asin,
      article_title: alt.title || alt.asin,
      category: "amazon",
      target_url: url,
    });
  };

  // 1. VERDICT VARIANT (Top box on single review pages)
  if (variant === "verdict") {
    const primaryDisplay = getProductDisplay(primaryProduct, true);
    return (
      <section
        aria-label="Veredicto barista y oferta en Amazon"
        className="my-8 rounded-3xl border-2 border-[#c87d32]/45 bg-gradient-to-br from-[#faf5ef] via-white to-[#fef3c7]/60 p-5 sm:p-7 shadow-[0_20px_50px_-28px_rgba(120,60,15,0.35)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--line)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primaryProduct.badge}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle
              viewMode={viewMode}
              onChange={setViewMode}
              theme="light"
            />
            <div className="inline-flex items-center gap-1 rounded-full bg-white border border-[var(--line)] px-2.5 py-1 text-[11px] font-bold text-slate-600">
              <span>Tienda Amazon:</span>
              <button
                type="button"
                onClick={() => changeRegion("US")}
                className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                  region === "US"
                    ? "bg-[#c87d32] text-white font-extrabold"
                    : "hover:text-slate-900"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
              <button
                type="button"
                onClick={() => changeRegion("ES")}
                className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                  region === "ES"
                    ? "bg-[#c87d32] text-white font-extrabold"
                    : "hover:text-slate-900"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
            </div>
          </div>
        </div>

        {viewMode === "table" ? (
          <ComparisonTable
            items={products}
            getDisplay={(p, isFirst) => getProductDisplay(p, isFirst)}
            region={region}
            shortStore={shortStore}
            theme="light"
            onAmazonClick={onAmazonClick}
          />
        ) : (
          <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="flex items-start gap-4">
                <ProductPhoto
                  imageUrl={primaryDisplay.imageUrl}
                  alt={primaryProduct.title}
                  categoryType={primaryProduct.categoryType}
                  boxClassName="h-24 w-24 sm:h-28 sm:w-28"
                  iconSize="lg"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-fxink leading-tight">
                    {primaryProduct.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
                    {primaryProduct.subtitle}
                  </p>
                  <LivePriceAndStock
                    display={primaryDisplay}
                    region={region}
                    theme="light"
                    onAltClick={(alt) => onAltAmazonClick(alt, "verdict")}
                  />
                </div>
              </div>

              {region === "ES" && (
                <VariationSelector
                  variations={variations}
                  dimensions={variationDimensions}
                  selectedAsin={selectedVariation?.asin || null}
                  onSelect={(v) => setSelectedVariation(v)}
                  theme="light"
                />
              )}

              <ul className="mt-4 space-y-2 text-sm text-fxink">
                {primaryProduct.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#e5a93c]/30 text-xs font-extrabold text-[#6b2d14]">
                      ✓
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm">
              {primaryProduct.specs && (
                <dl className="grid grid-cols-2 gap-2.5 text-xs mb-4">
                  <div className="rounded-xl bg-fxsky p-2.5">
                    <dt className="text-[var(--muted)] font-semibold">
                      Ancho Encimera
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {primaryProduct.specs.width}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fxsky p-2.5">
                    <dt className="text-[var(--muted)] font-semibold">
                      Portafiltro
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {primaryProduct.specs.portafilter}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fxsky p-2.5">
                    <dt className="text-[var(--muted)] font-semibold">
                      Calentamiento
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {primaryProduct.specs.heating}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fxsky p-2.5">
                    <dt className="text-[var(--muted)] font-semibold">
                      Presión / OPV
                    </dt>
                    <dd className="font-display font-extrabold text-fxink mt-0.5">
                      {primaryProduct.specs.pressure}
                    </dd>
                  </div>
                </dl>
              )}
              <a
                href={primaryDisplay.url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() =>
                  onAmazonClick(primaryProduct, "verdict", primaryDisplay.url)
                }
                className="btn btn-buy shine w-full text-sm !py-3.5"
              >
                <span>
                  🛒{" "}
                  {region === "ES" && primaryDisplay.priceDisplay
                    ? `Ver en Amazon.es (${primaryDisplay.priceDisplay})`
                    : primaryProduct.ctaLabel}
                </span>
                <span aria-hidden>↗</span>
              </a>
              <p className="mt-2 text-center text-[11px] text-[var(--muted)]">
                Envío Prime y garantía oficial en {storeName} ({activeTag})
              </p>
            </div>
          </div>
        )}

        {latestUpdatedLabel && (
          <p className="mt-4 border-t border-[var(--line)] pt-3 text-center text-[11px] text-[var(--muted)]">
            Precio y disponibilidad consultados en Amazon.es el{" "}
            {latestUpdatedLabel} h. Los precios y la disponibilidad están sujetos
            a cambios en Amazon.
          </p>
        )}
      </section>
    );
  }

  // 2. VS VARIANT (Side-by-side duel on comparison articles)
  if (variant === "vs") {
    const contenders = [primaryProduct, rivalProduct];
    return (
      <section
        aria-label="Comparativa rápida en Amazon"
        className="my-8 rounded-3xl border-2 border-[#c87d32]/45 bg-gradient-to-br from-[#1e1510] via-[#271911] to-[#3d1607] p-5 sm:p-7 text-white shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5a93c]/20 px-3 py-1 text-xs font-extrabold text-[#fef08a]">
              ⚖️ Duelo Directo · Disponibles en {storeName}
            </span>
            <h2 className="mt-1.5 font-display text-lg sm:text-xl font-extrabold">
              Comparativa Rápida de los 2 Modelos en Amazon
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle
              viewMode={viewMode}
              onChange={setViewMode}
              theme="dark"
            />
            <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 p-1 border border-white/15 text-xs">
              <button
                type="button"
                onClick={() => changeRegion("US")}
                className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-400 text-slate-950"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
              <button
                type="button"
                onClick={() => changeRegion("ES")}
                className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-400 text-slate-950"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
            </div>
          </div>
        </div>

        {viewMode === "table" ? (
          <ComparisonTable
            items={contenders}
            getDisplay={(p, isFirst) => getProductDisplay(p, isFirst)}
            region={region}
            shortStore={shortStore}
            theme="dark"
            onAmazonClick={onAmazonClick}
          />
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {contenders.map((prod, idx) => {
              const disp = getProductDisplay(prod, idx === 0);
              return (
                <div
                  key={prod.id + idx}
                  className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-5"
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <ProductPhoto
                        imageUrl={disp.imageUrl}
                        alt={prod.title}
                        categoryType={prod.categoryType}
                        boxClassName="h-20 w-20"
                        iconSize="md"
                      />
                      <div className="min-w-0">
                        <span className="inline-block rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-extrabold text-amber-300">
                          {prod.badge}
                        </span>
                        <h3 className="mt-2 font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                          {prod.title}
                        </h3>
                      </div>
                    </div>

                    <LivePriceAndStock
                      display={disp}
                      region={region}
                      theme="dark"
                      onAltClick={(alt) => onAltAmazonClick(alt, `vs-${idx}`)}
                    />

                    {idx === 0 && region === "ES" && (
                      <VariationSelector
                        variations={variations}
                        dimensions={variationDimensions}
                        selectedAsin={selectedVariation?.asin || null}
                        onSelect={(v) => setSelectedVariation(v)}
                        theme="dark"
                      />
                    )}

                    <p className="mt-2.5 text-xs text-white/75 leading-relaxed">
                      {prod.subtitle}
                    </p>
                    <ul className="mt-3.5 space-y-1.5 text-xs text-white/85">
                      {prod.features.slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#e5a93c] font-extrabold">✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a
                    href={disp.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => onAmazonClick(prod, `vs-${idx}`, disp.url)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-3 text-xs sm:text-sm font-extrabold text-slate-950 transition hover:from-amber-300 hover:to-amber-400"
                  >
                    <span>
                      {region === "ES" && disp.priceDisplay
                        ? `Ver oferta (${disp.priceDisplay}) en ${shortStore}`
                        : `${prod.ctaLabel} en ${shortStore}`}
                    </span>
                    <span aria-hidden>↗</span>
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {latestUpdatedLabel && (
          <p className="mt-4 border-t border-white/10 pt-3 text-center text-[11px] text-white/60">
            Precio y disponibilidad consultados en Amazon.es el{" "}
            {latestUpdatedLabel} h. Los precios y la disponibilidad están sujetos
            a cambios en Amazon.
          </p>
        )}
      </section>
    );
  }

  // 3. INLINE VARIANT (Mid-article high CTR card)
  if (variant === "inline") {
    const primaryDisplay = getProductDisplay(primaryProduct, true);
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#fffdf9] via-[#faf5ef] to-[#fef3c7]/45 p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primaryProduct.badge}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => changeRegion("US")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon Estados Unidos (${AMAZON_TAG_US})`}
            >
              🇺🇸 US
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => changeRegion("ES")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon España (${AMAZON_TAG_ES})`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <ProductPhoto
              imageUrl={primaryDisplay.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              boxClassName="h-20 w-20"
              iconSize="md"
            />
            <div className="min-w-0">
              <p className="font-display text-base sm:text-lg font-extrabold text-fxink leading-snug">
                {primaryProduct.title}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                {primaryProduct.subtitle}
              </p>
              <LivePriceAndStock
                display={primaryDisplay}
                region={region}
                theme="light"
                onAltClick={(alt) => onAltAmazonClick(alt, "inline")}
              />
            </div>
          </div>

          <div className="sm:shrink-0">
            <a
              href={primaryDisplay.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              onClick={() =>
                onAmazonClick(primaryProduct, "inline", primaryDisplay.url)
              }
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
            >
              <span>
                {region === "ES" && primaryDisplay.priceDisplay
                  ? `Ver en Amazon.es (${primaryDisplay.priceDisplay})`
                  : primaryProduct.ctaLabel}
              </span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </a>
          </div>
        </div>

        {region === "ES" && (
          <VariationSelector
            variations={variations}
            dimensions={variationDimensions}
            selectedAsin={selectedVariation?.asin || null}
            onSelect={(v) => setSelectedVariation(v)}
            theme="light"
          />
        )}

        {latestUpdatedLabel && (
          <p className="mt-3 text-[10px] text-[var(--muted)]">
            Precio y disponibilidad consultados en Amazon.es el{" "}
            {latestUpdatedLabel} h (sujetos a cambios).
          </p>
        )}
      </aside>
    );
  }

  // 4. SIDEBAR VARIANT (Sticky right column on desktop)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#fffdf8] to-[#faf5ef] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 Top en {shortStore}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white/90 px-2 py-0.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => changeRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇺🇸 US
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => changeRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.slice(0, 3).map((prod, idx) => {
            const disp = getProductDisplay(prod, idx === 0);
            return (
              <div
                key={prod.id + idx}
                className="rounded-xl border border-[var(--line)] bg-white p-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <ProductPhoto
                    imageUrl={disp.imageUrl}
                    alt={prod.title}
                    categoryType={prod.categoryType}
                    boxClassName="h-14 w-14"
                    iconSize="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs font-extrabold text-fxink leading-snug">
                      {prod.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--muted)] line-clamp-2">
                      {prod.subtitle}
                    </p>
                  </div>
                </div>
                <LivePriceAndStock
                  display={disp}
                  region={region}
                  theme="light"
                  compact
                />
                <a
                  href={disp.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() =>
                    onAmazonClick(prod, `sidebar-${idx}`, disp.url)
                  }
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
                >
                  <span>
                    {region === "ES" && disp.priceDisplay
                      ? `Ver (${disp.priceDisplay}) en ${shortStore}`
                      : `Ver en ${shortStore}`}
                  </span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] text-slate-500 leading-tight text-center">
          Afiliado oficial Amazon ({activeTag}).
          {latestUpdatedLabel
            ? ` Actualizado el ${latestUpdatedLabel} h.`
            : ""}
        </p>
      </div>
    );
  }

  // 5. SHOWCASE VARIANT (Full 3-product comparison grid + Table toggle)
  return (
    <section
      aria-label="Selección de cafeteras y accesorios recomendados en Amazon"
      className="my-12 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-[#120c08] via-[#1e1510] to-[#32170a] p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            🛒 Selección Barista CafeteraCompacta.com · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 font-display text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-white/75">
            {sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
          <ViewModeToggle
            viewMode={viewMode}
            onChange={setViewMode}
            theme="dark"
          />
          <div className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => changeRegion("US")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
              <button
                type="button"
                onClick={() => changeRegion("ES")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-white/75 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "table" ? (
        <ComparisonTable
          items={products}
          getDisplay={(p, isFirst) => getProductDisplay(p, isFirst)}
          region={region}
          shortStore={shortStore}
          theme="dark"
          onAmazonClick={onAmazonClick}
        />
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {products.map((product, index) => {
            const disp = getProductDisplay(product, index === 0);
            const isFeatured = index === 0;

            return (
              <div
                key={product.id + index}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${
                  isFeatured
                    ? "border-2 border-amber-400 bg-gradient-to-b from-amber-500/15 via-white/[0.06] to-white/[0.04] shadow-lg"
                    : "border border-white/15 bg-white/[0.05] hover:border-amber-400/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                        isFeatured
                          ? "bg-amber-400 text-slate-950"
                          : "bg-white/10 text-amber-300"
                      }`}
                    >
                      {product.badge}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-center">
                    {disp.imageUrl ? (
                      <ProductPhoto
                        imageUrl={disp.imageUrl}
                        alt={product.title}
                        categoryType={product.categoryType}
                        boxClassName="h-40 w-full max-w-[220px]"
                        iconSize="lg"
                      />
                    ) : (
                      <div className="w-full flex justify-start">
                        <CategoryIcon
                          type={product.categoryType}
                          size="md"
                        />
                      </div>
                    )}
                  </div>

                  <h3 className="mt-3.5 font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                    {product.title}
                  </h3>

                  <LivePriceAndStock
                    display={disp}
                    region={region}
                    theme="dark"
                    onAltClick={(alt) =>
                      onAltAmazonClick(alt, `showcase-${index}`)
                    }
                  />

                  {index === 0 && region === "ES" && (
                    <VariationSelector
                      variations={variations}
                      dimensions={variationDimensions}
                      selectedAsin={selectedVariation?.asin || null}
                      onSelect={(v) => setSelectedVariation(v)}
                      theme="dark"
                    />
                  )}

                  <p className="mt-2.5 text-xs text-white/75 leading-relaxed">
                    {product.subtitle}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs text-white/85">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 text-amber-400 font-bold">
                          ✓
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3.5">
                  <a
                    href={disp.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() =>
                      onAmazonClick(product, `showcase-${index}`, disp.url)
                    }
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400 shadow-md"
                        : "bg-white/15 text-white hover:bg-amber-400 hover:text-slate-950"
                    }`}
                  >
                    <span>
                      {region === "ES" && disp.priceDisplay
                        ? `Ver en Amazon.es (${disp.priceDisplay})`
                        : product.ctaLabel}
                    </span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-white/55">
        En calidad de Afiliado de Amazon ({activeTag}), CafeteraCompacta.com
        obtiene ingresos por las compras adscritas que cumplen los requisitos
        aplicables sin ningún sobrecoste para ti.
        {latestUpdatedLabel
          ? ` Precios y disponibilidad consultados en Amazon.es el ${latestUpdatedLabel} h (sujetos a cambios).`
          : ""}
      </p>
    </section>
  );
}
