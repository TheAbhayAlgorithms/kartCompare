"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  formatAvailability,
  formatCheckedAtIST,
  formatDeliveryFee,
  formatINRFromPaise,
} from "@/lib/format";
import type { ProductGroup } from "@/lib/sources/group";
import type { Offer } from "@/lib/sources/types";

type SortOrder = "price-asc" | "price-desc";
type AvailabilityFilter = "all" | "in-stock" | "include-unknown";

interface SearchResultsClientProps {
  products: ProductGroup[];
}

export function filterAndSortOffers(
  offers: Offer[],
  storeFilter: string,
  availabilityFilter: AvailabilityFilter,
  sortOrder: SortOrder
): Offer[] {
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

export function SearchResultsClient({ products }: SearchResultsClientProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("price-asc");
  const [storeFilter, setStoreFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [selectedDemoOfferId, setSelectedDemoOfferId] = useState<string | null>(null);
  const [expandedOffersByGroup, setExpandedOffersByGroup] = useState<Record<string, Offer[]>>({});
  const [loadingGroupId, setLoadingGroupId] = useState<string | null>(null);
  const [storeLookupError, setStoreLookupError] = useState<Record<string, string>>({});

  async function handleLoadAllStores(group: ProductGroup) {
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
      setExpandedOffersByGroup((prev) => ({
        ...prev,
        [group.id]: data.offers!,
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
    for (const product of products) {
      for (const offer of product.offers) {
        names.add(offer.storeName);
      }
    }
    return Array.from(names).sort();
  }, [products]);

  return (
    <div className="space-y-6">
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

      {products.map((product) => {
        const effectiveOffers = expandedOffersByGroup[product.id] ?? product.offers;
        const visibleOffers = filterAndSortOffers(
          effectiveOffers,
          storeFilter,
          availabilityFilter,
          sortOrder
        );

        const lowestPriceINR =
          visibleOffers.length > 0
            ? Math.min(...visibleOffers.map((offer) => offer.priceINR))
            : null;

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
                <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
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

                  return (
                    <li key={offer.id} className="p-4 sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-semibold text-slate-900 dark:text-white">
                              {offer.storeName}
                            </span>
                            {isLowest ? (
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200">
                                Lowest among results found
                              </span>
                            ) : null}
                          </div>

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

                        <div className="shrink-0">
                          {offer.url ? (
                            <a
                              href={offer.url}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              className="inline-block w-full rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 sm:w-auto"
                            >
                              Go to store
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedDemoOfferId((curr) =>
                                  curr === offer.id ? null : offer.id
                                )
                              }
                              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 sm:w-auto"
                            >
                              Go to store
                            </button>
                          )}
                        </div>
                      </div>

                      {showDemoNotice ? (
                        <p
                          role="status"
                          className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                        >
                          Demo mode: &ldquo;{offer.storeName}&rdquo; is a fictional store. Safe
                          outbound redirects (<code>/go/[offerId]</code>) are added in Module 5.
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </article>
        );
      })}
    </div>
  );
}
