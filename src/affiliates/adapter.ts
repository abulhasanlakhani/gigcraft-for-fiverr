import { sanitizeFiverrUrl } from "../security/sanitizer.js";

/**
 * Adapter seam for optional Official Fiverr Affiliate API integration in v2+.
 * In v1, NoopAffiliateAdapter passes clean, verified Fiverr URLs through untouched.
 */
export interface AffiliateAdapter {
  readonly name: string;
  readonly enabled: boolean;
  decorateLink(rawFiverrUrl: string, campaign?: string): string | undefined;
}

export class NoopAffiliateAdapter implements AffiliateAdapter {
  public readonly name = "noop";
  public readonly enabled = false;

  public decorateLink(rawFiverrUrl: string): string | undefined {
    return sanitizeFiverrUrl(rawFiverrUrl);
  }
}

export function createDefaultAffiliateAdapter(): AffiliateAdapter {
  return new NoopAffiliateAdapter();
}
