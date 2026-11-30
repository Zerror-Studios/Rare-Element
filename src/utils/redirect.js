/**
 * Safe post-login redirect (PRD-002 RSEC-6) on the kit's `safeNextPath`
 * (PRD-002 FR-4.1): `?next=` is attacker-controlled, so it is kept only
 * when it resolves to a path on this origin, carries no control
 * characters and isn't the login page; anything else falls back to `/`.
 */

import { safeNextPath } from "@zcom/storefront-kit/core";

const DEFAULT_PATH = "/";

// The kit refuses `/login` as a target; this store's sign-in page is
// `/account/login` since the Shopify paths (2026-12-01), refused here.
const LOGIN_PATH_PATTERN = /^\/account\/login(?:[/?#]|$)/;

/** Same-origin path (`/path?query#hash`) for `next`, or `fallback`. */
export const getSafeNextPath = (next, fallback = DEFAULT_PATH, origin) => {
  const value = Array.isArray(next) ? next[0] : next;
  if (typeof value !== "string") return fallback;
  const path = origin
    ? safeNextPath(value, origin, fallback)
    : safeNextPath(value, undefined, fallback);
  return LOGIN_PATH_PATTERN.test(path) ? fallback : path;
};

/** Safe `?next=` of the current page (set by the proxy's login guard). */
export const getNextPath = (fallback = DEFAULT_PATH) => {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return getSafeNextPath(next, fallback);
};
