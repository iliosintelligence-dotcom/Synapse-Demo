/* What the buyer-facing "Verified" badge on a listing shows (client decision, 2026-12-15).
 *
 * The client wants the badge to be about the AGENCY, not about Synapse checking each house:
 * an agency cannot add a listing until it has uploaded its CAC certificate (the database
 * enforces that, see synapse-platform migration 20261005100000_cac_before_listing.sql),
 * so every live listing is shown as "Verified".
 *
 * This is DISPLAY ONLY. The property's own verification_status in the database is untouched
 * and still locked by RLS and triggers; the verification desk, agency portal and the
 * property check results keep reading the real value.
 *
 * To go back to per-property badges, set SHOW_ALL_LISTINGS_VERIFIED to false.
 */
export const SHOW_ALL_LISTINGS_VERIFIED = true;

/** Should this listing's badge read "Verified"? Pass the listing's own verification status (or verified flag). */
export function showsVerified(status?: unknown): boolean {
  if (SHOW_ALL_LISTINGS_VERIFIED) return true;
  return status === "verified" || status === true || status === "true";
}

/** The status the badge should use, for code that branches on the status string. */
export function badgeStatus(status?: string | null): string {
  return showsVerified(status) ? "verified" : status || "unverified";
}
