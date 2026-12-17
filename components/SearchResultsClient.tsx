"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  formatAvailability,
  formatCheckedAtIST,
  formatDeliveryFee,
  formatINRFromPaise,
} from "@/lib/format";
import { computeMedian, type MatchedOffer, type MatchedProductGroup } from "@/lib/matching/match";
import { normalizeOffer } from "@/lib/matching/normalize";
import { getStoreSearchFallbackUrl, isAffiliateLinksEnabled } from "@/lib/security/outbound";
import type { Offer } from "@/lib/sources/types";

type SortOrder = "price-asc" | "price-desc";
type AvailabilityFilter = "all" | "in-stock" | "include-unknown";

interface SearchResultsClientProps {
  products: MatchedProductGroup[];
  similarProducts?: MatchedProductGroup[];
}

export function filterAndSortOffers<T extends Offer>(
  offers: T[],
  storeFilter: string,
  availabilityFilter: AvailabilityFilter,
  sortOrder: SortOrder
): T[] {
  const filtered = offers.filter((offer) => {
    if (storeFilter !== "all" && offer.storeName !== storeFilter) {
      return false;
    }
    if (availabilityFilter === "in-stock") {
      return offer.inStock === true;
    }
    if (availabilityFilter === "include-unknown") {
      return offer.inStock === true || offer.inStock === null;
    }
    return true;
  });

  return [...filtered].sort((a, b) =>
    sortOrder === "price-asc" ? a.priceINR - b.priceINR : b.priceINR - a.priceINR
  );
}

export function SearchResultsClient({ products, similarProducts = [] }: SearchResultsClientProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("price-asc");
  const [storeFilter, setStoreFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [selectedDemoOfferId, setSelectedDemoOfferId] = useState<string | null>(null);
  const [expandedOffersByGroup, setExpandedOffersByGroup] = useState<
    Record<string, MatchedOffer[]>
  >({});
  const [loadingGroupId, setLoadingGroupId] = useState<string | null>(null);
  const [storeLookupError, setStoreLookupError] = useState<Record<string, string>>({});
  const [reportingOfferId, setReportingOfferId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>("Wrong price");
  const [reportNote, setReportNote] = useState<string>("");
  const [reportHoneypot, setReportHoneypot] = useState<string>("");
  const [reportStatusByOffer, setReportStatusByOffer] = useState<Record<string, string>>({});
  const [submittingReport, setSubmittingReport] = useState<boolean>(false);

  async function handleReportSubmit(e: React.FormEvent, offer: MatchedOffer) {
    e.preventDefault();
    if (submittingReport) return;
    setSubmittingReport(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offerId: offer.id,
          storeName: offer.storeName,
          reason: reportReason,
          note: reportNote.trim() || undefined,
          website: reportHoneypot,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { message?: string };
        setReportStatusByOffer((prev) => ({
          ...prev,
          [offer.id]: data.message ?? "Could not submit report.",
        }));
      } else {
        setReportStatusByOffer((prev) => ({
          ...prev,
          [offer.id]: "Thanks! Your report has been submitted for review.",
        }));
        setReportNote("");
        setReportingOfferId(null);
      }
    } finally {
      setSubmittingReport(false);
    }
  }

  async function handleLoadAllStores(group: MatchedProductGroup) {
    if (!group.immersiveToken || loadingGroupId === group.id) return;
    setLoadingGroupId(group.id);
    setStoreLookupError((prev) => {
      const next = { ...prev };
      delete next[group.id];
      return next;
    });
    try {
      const res = await fetch(
        `/api/product/stores?token=${encodeURIComponent(group.immersiveToken)}`
      );
      const data = (await res.json()) as { offers?: Offer[]; message?: string };
      if (!res.ok || !data.offers) {
        throw new Error(data.message || "Could not load store links");
      }
      const median = computeMedian(data.offers.map((o) => o.priceINR));
      const matched: MatchedOffer[] = data.offers.map((o) => ({
        ...o,
        specs: normalizeOffer(o),
        checkCarefully: data.offers!.length >= 2 && o.priceINR < median * 0.65,
      }));
      setExpandedOffersByGroup((prev) => ({
        ...prev,
        [group.id]: matched,
      }));
    } catch (err) {
      setStoreLookupError((prev) => ({
        ...prev,
        [group.id]: err instanceof Error ? err.message : "Could not load store links",
      }));
    } finally {
      setLoadingGroupId(null);
    }
  }

  const allStores = useMemo(() => {
    const names = new Set<string>();
    for (const product of [...products, ...similarProducts]) {
      for (const offer of product.offers) {
        names.add(offer.storeName);
      }
    }
    return Array.from(names).sort();
  }, [products, similarProducts]);

  function renderGroupCard(product: MatchedProductGroup) {
    const effectiveOffers = expandedOffersByGroup[product.id] ?? product.offers;
    const visibleOffers = filterAndSortOffers(
      effectiveOffers,
      storeFilter,
      availabilityFilter,
      sortOrder
    );

    const lowestPriceINR =
      visibleOffers.length > 0 ? Math.min(...visibleOffers.map((offer) => offer.priceINR)) : null;

    return (
      <article
        key={product.id}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:p-6">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.title}
              width={96}
              height={96}
              unoptimized={product.imageUrl.startsWith("http")}
              className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-contain p-2 dark:border-slate-700 dark:bg-slate-800"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800">
              No image
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-900 dark:bg-sky-900/50 dark:text-sky-200">
                {product.confidence}
              </span>
              {product.condition !== "new" ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 capitalize dark:bg-amber-900/50 dark:text-amber-200">
                  {product.condition}
                </span>
              ) : null}
              {product.itemKind !== "main" ? (
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-900 capitalize dark:bg-purple-900/50 dark:text-purple-200">
                  {product.itemKind}
                </span>
              ) : null}
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
              {product.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Variant: {product.variant}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
              Showing {visibleOffers.length} of {effectiveOffers.length} store offers
            </p>
            {product.immersiveToken && !expandedOffersByGroup[product.id] ? (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => handleLoadAllStores(product)}
                  disabled={loadingGroupId === product.id}
                  className="rounded-lg border border-sky-600 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-50 disabled:opacity-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-950/50"
                >
                  {loadingGroupId === product.id
                    ? "Loading stores..."
                    : "Compare all stores (uses 1 lookup)"}
                </button>
                {storeLookupError[product.id] ? (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {storeLookupError[product.id]}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {visibleOffers.length === 0 ? (
          <div className="p-6 text-sm text-slate-600 dark:text-slate-300">
            No offers match the selected store or availability filters.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleOffers.map((offer) => {
              const isLowest = lowestPriceINR !== null && offer.priceINR === lowestPriceINR;
              const showDemoNotice = selectedDemoOfferId === offer.id;
              const storeSearchFallbackUrl = !offer.url
                ? getStoreSearchFallbackUrl(offer.storeName, offer.title)
                : null;
              const showAffiliateDisclosure = isAffiliateLinksEnabled();

              return (
                <li key={offer.id} className="p-4 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold text-slate-900 dark:text-white">
                          {offer.storeName}
                        </span>
                        {isLowest && !storeSearchFallbackUrl ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200">
                            Lowest among results found
                          </span>
                        ) : null}
                        {offer.checkCarefully && !storeSearchFallbackUrl ? (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-900 dark:bg-rose-900/50 dark:text-rose-200">
                            check carefully
                          </span>
                        ) : null}
                      </div>

                      {!storeSearchFallbackUrl ? (
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <span className="text-xl font-bold text-slate-900 dark:text-white">
                            {formatINRFromPaise(offer.priceINR)}
                          </span>
                          {offer.mrpINR !== null ? (
                            <span className="text-sm text-slate-500 line-through dark:text-slate-400">
                              MRP {formatINRFromPaise(offer.mrpINR)}
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          No direct product price feed available for this store.
                        </p>
                      )}

                      <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex gap-1">
                          <dt className="font-medium">Delivery:</dt>
                          <dd>{formatDeliveryFee(offer.deliveryFeeINR)}</dd>
                        </div>
                        <div className="flex gap-1">
                          <dt className="font-medium">Availability:</dt>
                          <dd>{formatAvailability(offer.inStock)}</dd>
                        </div>
                        <div className="flex gap-1">
                          <dt className="font-medium">Source:</dt>
                          <dd>{offer.sourceId}</dd>
                        </div>
                        <div className="flex gap-1">
                          <dt className="font-medium">Checked at:</dt>
                          <dd>{formatCheckedAtIST(offer.checkedAt)}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
                      {offer.url ? (
                        <a
                          href={`/go/${encodeURIComponent(offer.id)}`}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          className="inline-block w-full rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 sm:w-auto"
                        >
                          Go to store
                        </a>
                      ) : storeSearchFallbackUrl ? (
                        <a
                          href={storeSearchFallbackUrl}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          className="inline-block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-900 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 sm:w-auto"
                        >
                          Search on {offer.storeName}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedDemoOfferId((curr) => (curr === offer.id ? null : offer.id))
                          }
                          className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 sm:w-auto"
                        >
                          Go to store
                        </button>
                      )}
                      {showAffiliateDisclosure ? (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Affiliate link disclosure: may earn commission.
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setReportingOfferId((curr) => (curr === offer.id ? null : offer.id));
                          setReportReason("Wrong price");
                          setReportNote("");
                        }}
                        className="text-xs text-slate-500 underline hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        Report wrong price or link
                      </button>
                    </div>
                  </div>

                  {reportStatusByOffer[offer.id] ? (
                    <p
                      role="status"
                      className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                    >
                      {reportStatusByOffer[offer.id]}
                    </p>
                  ) : null}

                  {reportingOfferId === offer.id ? (
                    <form
                      onSubmit={(e) => handleReportSubmit(e, offer)}
                      className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <label
                          htmlFor={`reason-${offer.id}`}
                          className="text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Reason
                        </label>
                        <select
                          id={`reason-${offer.id}`}
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="Wrong price">Wrong price</option>
                          <option value="Out of stock / wrong availability">
                            Out of stock / wrong availability
                          </option>
                          <option value="Broken or wrong store link">
                            Broken or wrong store link
                          </option>
                          <option value="Wrong product variant matched">
                            Wrong product variant matched
                          </option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor={`note-${offer.id}`}
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Optional note (no email required)
                        </label>
                        <textarea
                          id={`note-${offer.id}`}
                          value={reportNote}
                          onChange={(e) => setReportNote(e.target.value)}
                          maxLength={500}
                          rows={2}
                          placeholder="Describe what looks wrong..."
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="hidden" aria-hidden="true">
                        <label htmlFor={`website-${offer.id}`}>Website</label>
                        <input
                          id={`website-${offer.id}`}
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={reportHoneypot}
                          onChange={(e) => setReportHoneypot(e.target.value)}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={submittingReport}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-sky-600"
                        >
                          {submittingReport ? "Submitting..." : "Submit report"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportingOfferId(null)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : null}

                  {showDemoNotice ? (
                    <p
                      role="status"
                      className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                    >
                      Demo mode: &ldquo;{offer.storeName}&rdquo; is a fictional store. Safe outbound
                      redirects (<code>/go/[offerId]</code>) are added in Module 5.
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <section
        aria-label="Sort and filter offers"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="sort-price"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Sort by price
          </label>
          <select
            id="sort-price"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-store"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Filter by store
          </label>
          <select
            id="filter-store"
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All stores</option>
            {allStores.map((store) => (
              <option key={store} value={store}>
                {store}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-availability"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Availability
          </label>
          <select
            id="filter-availability"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All offers</option>
            <option value="in-stock">In stock only</option>
            <option value="include-unknown">In stock or not known</option>
          </select>
        </div>
      </section>

      <div className="space-y-6">{products.map(renderGroupCard)}</div>

      {similarProducts.length > 0 ? (
        <section aria-label="Similar products" className="space-y-4">
          <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Similar products</h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Different storage, size, condition, or accessories kept separate so prices are never
              mixed.
            </p>
          </div>
          <div className="space-y-6">{similarProducts.map(renderGroupCard)}</div>
        </section>
      ) : null}
    </div>
  );
}
