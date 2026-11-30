/**
 * Shopify paths and linked variants (backend storefront contract §1;
 * owner, 2026-12-01, backend PRD-053 context)
 *
 * The store's pages sit on Shopify's paths (`/products/<slug>`,
 * `/collections/all`, `/collections/<slug>`, `/pages/contact`,
 * `/policies/*`, `/account/login`, `/account/orders/<id>`, `/cart`); the
 * live store's old indexed paths answer one permanent 308 to the new page,
 * and a product link's `?variant=<id>` picks that variant (Merchant Center
 * needs it preselected).
 */

import { existsSync } from "node:fs";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

const { linkedVariantOf, optionsOfVariant } = await import(
  "@/utils/linked-variant"
);
const { getSafeNextPath } = await import("@/utils/redirect");
const { default: nextConfig } = await import("../next.config.mjs");
const redirects = await nextConfig.redirects();

// ─── Fixtures ─────────────────────────────────────────────────────────────

const PRODUCT = {
  productOptions: [
    { optionName: "Metal", choices: [{ name: "Gold" }, { name: "Silver" }] },
    { optionName: "Size", choices: [{ name: "6" }, { name: "7" }] },
  ],
  variants: [
    { _id: "v1", optionValues: ["Gold", "6"] },
    { _id: "v2", optionValues: ["7", "Silver"] },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────

describe("linked variant", () => {
  it("selects the options of the variant the link names", () => {
    const linked = linkedVariantOf(PRODUCT, "?variant=v2");
    assert.equal(linked.variant._id, "v2");
    assert.deepEqual(linked.selection, { Metal: "Silver", Size: "7" });
  });

  it("ignores a missing or unknown variant", () => {
    assert.equal(linkedVariantOf(PRODUCT, ""), null);
    assert.equal(linkedVariantOf(PRODUCT, "?variant=nope"), null);
  });

  it("refuses a variant that lacks a value for an option", () => {
    assert.equal(
      optionsOfVariant(PRODUCT.productOptions, { optionValues: ["Gold"] }),
      null,
    );
  });
});

describe("legacy path redirects", () => {
  const target = (source) =>
    redirects.find((rule) => rule.source === source)?.destination;

  it("sends every old indexed path to its new page, permanently", () => {
    const expected = {
      "/products": "/collections/all",
      "/collections": "/collections/all",
      "/collections/:collection/products/:product": "/products/:product",
      "/contact": "/pages/contact",
      "/privacy-policy": "/policies/privacy-policy",
      "/terms-of-service": "/policies/terms-of-service",
      "/shipping-returns": "/policies/shipping-policy",
      "/login": "/account/login",
      "/account/order/:id": "/account/orders/:id",
    };
    for (const [source, destination] of Object.entries(expected)) {
      assert.equal(target(source), destination, source);
    }
    assert.ok(
      redirects
        .filter((rule) => rule.source !== "/cart")
        .every((rule) => rule.permanent === true),
    );
  });

  it("opens the bag drawer for /cart, with no cart page", () => {
    const cart = redirects.find((rule) => rule.source === "/cart");
    assert.equal(cart?.destination, "/?cart=open");
    assert.equal(cart?.permanent, false);
    assert.ok(!existsSync("src/app/cart"));
  });

  it("never redirects the real collection pages", () => {
    assert.equal(target("/collections/all"), undefined);
    assert.equal(target("/collections/:slug"), undefined);
    assert.ok(redirects.every((rule) => rule.destination !== "/products"));
  });
});

describe("page folders", () => {
  it("serves the Shopify paths from real pages", () => {
    for (const page of [
      "src/app/collections/all/page.jsx",
      "src/app/collections/[slug]/page.jsx",
      "src/app/pages/contact/page.jsx",
      "src/app/policies/privacy-policy/page.jsx",
      "src/app/policies/terms-of-service/page.jsx",
      "src/app/policies/shipping-policy/page.jsx",
      "src/app/account/login/page.jsx",
      "src/app/account/orders/[id]/page.jsx",
    ]) {
      assert.ok(existsSync(page), page);
    }
  });

  it("keeps no page on the old paths", () => {
    for (const page of [
      "src/app/products/page.jsx",
      "src/app/contact/page.jsx",
      "src/app/login/page.jsx",
      "src/app/account/order/[id]/page.jsx",
    ]) {
      assert.ok(!existsSync(page), page);
    }
  });
});

describe("sign-in return path", () => {
  it("never returns to the sign-in page itself", () => {
    assert.equal(getSafeNextPath("/account/login?next=%2F"), "/");
    assert.equal(getSafeNextPath("/account/orders/abc"), "/account/orders/abc");
  });
});
