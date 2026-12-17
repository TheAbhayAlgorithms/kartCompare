import { z } from "zod";

export const OfferSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  storeName: z.string().min(1),
  title: z.string().min(1),
  brand: z.string().min(1).nullable(),
  model: z.string().min(1).nullable(),
  variant: z.string().min(1).nullable(),
  gtin: z.string().min(1).nullable(),
  /** Integer paise (e.g., ₹2,499 = 249900). */
  priceINR: z.number().int().nonnegative(),
  /** Integer paise or null when MRP is not provided. */
  mrpINR: z.number().int().nonnegative().nullable(),
  /** Integer paise (0 = free delivery) or null when not known. */
  deliveryFeeINR: z.number().int().nonnegative().nullable(),
  /** true = in stock, false = out of stock, null = not known. */
  inStock: z.boolean().nullable(),
  url: z.string().url().nullable(),
  imageUrl: z.string().min(1).nullable(),
  checkedAt: z.string().datetime(),
  /** Optional token for Step 2 on-demand store lookup (e.g. SerpApi immersive product). */
  immersiveToken: z.string().min(1).nullable().optional(),
});

export type Offer = z.infer<typeof OfferSchema>;

export type AdapterAvailabilityState = "enabled" | "waiting_for_credentials" | "unavailable";

export interface SourceAdapter {
  readonly id: string;
  readonly name: string;
  isEnabled(): boolean;
  getAvailabilityState?(): AdapterAvailabilityState;
  getStatusReason?(): string;
  search(query: string, signal?: AbortSignal): Promise<Offer[]>;
}

export const AdapterExecutionStatusSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(["ok", "error", "timeout", "disabled"]),
  offerCount: z.number().int().nonnegative(),
  durationMs: z.number().int().nonnegative(),
  error: z.string().nullable(),
});

export type AdapterExecutionStatus = z.infer<typeof AdapterExecutionStatusSchema>;

export const AggregatedSearchResponseSchema = z.object({
  query: z.string(),
  offers: z.array(OfferSchema),
  sources: z.array(AdapterExecutionStatusSchema),
  failedSources: z.array(z.string()),
  isDemo: z.boolean(),
});

export type AggregatedSearchResponse = z.infer<typeof AggregatedSearchResponseSchema>;
