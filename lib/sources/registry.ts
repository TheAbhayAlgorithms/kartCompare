import { DemoAdapter } from "./demo-adapter";
import type { SourceAdapter } from "./types";

/**
 * Returns all registered source adapters in priority order.
 * New adapters (Module 3+) are added here without changing search routes.
 */
export function getRegisteredAdapters(): SourceAdapter[] {
  return [new DemoAdapter()];
}
