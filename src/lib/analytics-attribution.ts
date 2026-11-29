/** Closed vocabulary: adding a campaign requires code review, never a free-text slug. */
const sources = ["google", "bing", "newsletter", "linkedin", "facebook", "instagram", "partner"];
const mediums = ["cpc", "organic", "email", "social", "referral"];
const campaigns = ["archwalk-360", "seo-phase-1", "launch", "newsletter", "virtual-tour-guide", "demo"];
const referralOrigins = new Set([
  "https://www.google.com", "https://www.google.co.uk", "https://www.google.com.pk",
  "https://www.bing.com", "https://duckduckgo.com", "https://search.yahoo.com",
  "https://www.linkedin.com", "https://l.facebook.com", "https://www.facebook.com",
  "https://www.instagram.com", "https://github.com", "https://chatgpt.com", "https://www.perplexity.ai",
]);

export function approvedAttribution(href: string, referrer: string): Record<string, string> {
  const fields: Record<string, string> = { page_referrer: "" };
  try {
    const url = new URL(referrer);
    // Never reflect even a hostname supplied by an unknown referring site.
    if (!url.username && !url.password && !url.port && referralOrigins.has(url.origin))
      fields.page_referrer = url.origin + "/";
  } catch { /* Direct or unrecognized referral stays blank. */ }
  try {
    const query = new URL(href).searchParams;
    const approved = [["utm_source", sources], ["utm_medium", mediums], ["utm_campaign", campaigns]] as const;
    // Reject the entire campaign on duplicate or unapproved values. No trim,
    // case folding or partial token matching that might disguise sensitive data.
    if (approved.some(([key, values]) => query.has(key)
      && (query.getAll(key).length !== 1 || !values.includes(query.get(key)!)))) return fields;
    if (!query.has("utm_source") || !query.has("utm_medium")) return fields;
    fields.campaign_source = query.get("utm_source")!;
    fields.campaign_medium = query.get("utm_medium")!;
    if (query.has("utm_campaign")) fields.campaign_name = query.get("utm_campaign")!;
  } catch { /* Invalid entry URLs carry no campaign. */ }
  return fields;
}
