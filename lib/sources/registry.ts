import { AmazonCreatorsStubAdapter } from "./amazon-stub";
import { CuelinksAffiliateAdapter } from "./cuelinks-adapter";
import { DemoAdapter } from "./demo-adapter";
import { FlipkartAffiliateAdapter } from "./flipkart-adapter";
import { SerpApiShoppingAdapter } from "./serpapi-adapter";
import type { SourceAdapter } from "./types";

/**
 * Returns all registered source adapters in priority order.
 */
export function getRegisteredAdapters(): SourceAdapter[] {
  return [
    new SerpApiShoppingAdapter(),
    new AmazonCreatorsStubAdapter(),
    new FlipkartAffiliateAdapter(),
    new CuelinksAffiliateAdapter(),
    new DemoAdapter(),
  ];
}
