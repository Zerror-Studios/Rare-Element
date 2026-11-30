/**
 * Legacy category paths (2026-12-01, backend PRD-053 context)
 *
 * Categories lived at `/<slug>` until the store moved to Shopify's paths;
 * they are now at `/collections/<slug>`. Search engines still hold the old
 * URLs, so this catch-all only forwards: the category a path names answers
 * one 308 to its own `/collections/<slug>` (query kept), anything else is a
 * 404. It renders nothing itself.
 */

import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { GET_CLIENT_SIDE_CATEGORY_BY_SLUG } from "@/graphql";
import { serverQuery } from "@/lib/server-query";
import { isNotFoundError } from "@/utils/errors";

// Reads the query string to keep it on the redirect.
export const dynamic = "force-dynamic";

// ─── Helpers ──────────────────────────────────────────────────────────────

/**
 * The category for a slug, or null when it doesn't exist. Other failures
 * throw to the error boundary, so a backend blip is never a 404 (SF-14).
 */
const getCategory = cache(async (slug) => {
  try {
    const response = await serverQuery(GET_CLIENT_SIDE_CATEGORY_BY_SLUG, {
      slug,
      limit: 1,
      offset: 0,
    });
    return response?.getClientSideCategory || null;
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
});

/** The requested path as one slug ("a/b"), each segment decoded. */
const toRequestedSlug = (categories = []) =>
  categories
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/");

/** The whole path as a slug first (a nested slug), then its last segment. */
const findCategory = async (categories = []) => {
  const requested = toRequestedSlug(categories);
  if (categories.length > 1) {
    // A slug the API refuses (it holds a `/`) just falls back to the segment
    const whole = await getCategory(requested).catch(() => null);
    if (whole) return whole;
  }
  return await getCategory(requested.split("/").pop());
};

/** `?a=1&b=2` from Next's searchParams object, or "". */
const toQueryString = (searchParams = {}) => {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(searchParams)) {
    for (const item of [].concat(value ?? [])) query.append(name, item);
  }
  const text = query.toString();
  return text ? `?${text}` : "";
};

// ─── Page ─────────────────────────────────────────────────────────────────

export const metadata = {
  robots: "noindex, nofollow",
};

export default async function Page({ params, searchParams }) {
  const { categories } = await params;
  const category = await findCategory(categories);
  if (!category?.slug) notFound();

  const query = toQueryString(await searchParams);
  permanentRedirect(
    `/collections/${encodeURIComponent(category.slug)}${query}`,
  );
}
