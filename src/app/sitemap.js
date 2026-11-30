/**
 * sitemap.xml (PRD-014 FR-2.8, UX-33)
 *
 * The public pages, every storefront category and the published products,
 * and the published lookbooks, read from the catalog with the anonymous
 * server client. Capped at
 * `SITEMAP_PRODUCT_LIMIT` products (pages of `SITEMAP_PAGE_SIZE`, the
 * backend's page cap) so one request never walks an unbounded catalog. A
 * catalog failure still serves the static pages; the next revalidation
 * fills the rest in.
 */

import { getLookbooks } from "@zcom/storefront-kit/server";
import { GET_CLIENT_SIDE_CATEGORIES, GET_SITEMAP_PRODUCTS } from "@/graphql";
import { serverQuery } from "@/lib/server-query";
import { ProductStatus } from "@/utils/Constant";
import { SITE_URL_CONFIGURED, toCanonicalUrl } from "@/utils/env";

// ─── Constants ────────────────────────────────────────────────────────────

export const revalidate = 3600;

const SITEMAP_PAGE_SIZE = 100;
const SITEMAP_PRODUCT_LIMIT = 1000;
const SITEMAP_CATEGORY_LIMIT = 100;
const SITEMAP_LOOKBOOK_LIMIT = 50;

const STATIC_PATHS = [
  { path: "/", priority: 1 },
  { path: "/collections/all", priority: 0.9 },
  { path: "/pages/contact", priority: 0.5 },
  { path: "/policies/shipping-policy", priority: 0.3 },
  { path: "/policies/privacy-policy", priority: 0.3 },
  { path: "/policies/terms-of-service", priority: 0.3 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────

/** `/collections/<slug>`: one segment, a nested slug's `/` encoded. */
const toCategoryPath = (slug) =>
  `/collections/${encodeURIComponent(String(slug))}`;

const toDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : undefined;
};

async function fetchProductEntries() {
  const entries = [];
  for (
    let offset = 0;
    offset < SITEMAP_PRODUCT_LIMIT;
    offset += SITEMAP_PAGE_SIZE
  ) {
    const data = await serverQuery(GET_SITEMAP_PRODUCTS, {
        offset,
        limit: SITEMAP_PAGE_SIZE,
        filters: { status: ProductStatus.PUBLISHED },
      });
    const page = data?.getClientSideProducts;
    const products = page?.products || [];
    products
      .filter((product) => product?.slug)
      .forEach((product) =>
        entries.push({
          url: toCanonicalUrl(`/products/${encodeURIComponent(product.slug)}`),
          lastModified: toDate(product.updatedAt),
          changeFrequency: "weekly",
          priority: 0.8,
        }),
      );
    if (
      products.length < SITEMAP_PAGE_SIZE ||
      offset + SITEMAP_PAGE_SIZE >= (page?.totalCount || 0)
    ) {
      break;
    }
  }
  return entries;
}

async function fetchCategoryEntries() {
  const data = await serverQuery(GET_CLIENT_SIDE_CATEGORIES, {
      offset: 0,
      limit: SITEMAP_CATEGORY_LIMIT,
      filter: { isSpecialCategory: false },
    });
  return (data?.getClientSideCategories?.categories || [])
    .filter((category) => category?.slug)
    .map((category) => ({
      url: toCanonicalUrl(toCategoryPath(category.slug)),
      changeFrequency: "weekly",
      priority: 0.7,
    }));
}

/** `/lookbook` and each published lookbook; nothing while there are none. */
async function fetchLookbookEntries() {
  const { lookbooks } = await getLookbooks({ limit: SITEMAP_LOOKBOOK_LIMIT });
  if (!lookbooks.length) return [];
  return [
    { url: toCanonicalUrl("/lookbook"), changeFrequency: "weekly", priority: 0.6 },
    ...lookbooks
      .filter((lookbook) => lookbook?.slug)
      .map((lookbook) => ({
        url: toCanonicalUrl(`/lookbook/${encodeURIComponent(lookbook.slug)}`),
        lastModified: toDate(lookbook.publishedAt),
        changeFrequency: "weekly",
        priority: 0.6,
      })),
  ];
}

// ─── Route ────────────────────────────────────────────────────────────────

export default async function sitemap() {
  // No configured origin (W2V-C-04): list nothing rather than another site.
  if (!SITE_URL_CONFIGURED) return [];
  const staticEntries = STATIC_PATHS.map(({ path, priority }) => ({
    url: toCanonicalUrl(path),
    changeFrequency: "weekly",
    priority,
  }));

  // A section that fails (or no gateway configured) is left out
  const [categories, products, lookbooks] = await Promise.allSettled([
    fetchCategoryEntries(),
    fetchProductEntries(),
    fetchLookbookEntries(),
  ]);
  return [
    ...staticEntries,
    ...(categories.status === "fulfilled" ? categories.value : []),
    ...(products.status === "fulfilled" ? products.value : []),
    ...(lookbooks.status === "fulfilled" ? lookbooks.value : []),
  ];
}
