import { describe, expect, it } from "vitest";
import { SHOW_ALL_LISTINGS_VERIFIED, badgeStatus, showsVerified } from "./listingBadge";

describe("listing badge", () => {
  it("a really verified listing always shows Verified", () => {
    expect(showsVerified("verified")).toBe(true);
    expect(showsVerified(true)).toBe(true);
    expect(badgeStatus("verified")).toBe("verified");
  });
  it("every other listing follows the switch", () => {
    for (const s of ["unverified", "in_progress", "rejected", undefined, null, "", false]) {
      expect(showsVerified(s)).toBe(SHOW_ALL_LISTINGS_VERIFIED);
    }
    expect(badgeStatus("in_progress")).toBe(SHOW_ALL_LISTINGS_VERIFIED ? "verified" : "in_progress");
    expect(badgeStatus(null)).toBe(SHOW_ALL_LISTINGS_VERIFIED ? "verified" : "unverified");
  });
});
