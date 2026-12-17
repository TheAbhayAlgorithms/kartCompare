import { DemoAdapter } from "./demo-adapter";
import { SerpApiShoppingAdapter } from "./serpapi-adapter";
import type { SourceAdapter } from "./types";

/**
 * Returns all registered source adapters in priority order.
 */
export function getRegisteredAdapters(): SourceAdapter[] {
  return [new SerpApiShoppingAdapter(), new DemoAdapter()];
}
