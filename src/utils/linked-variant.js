/**
 * Linked variant (backend storefront contract §1, PRD-034)
 *
 * Product feeds and emails link a variant as `/products/<slug>?variant=<id>`,
 * and Merchant Center needs that variant shown on landing. These turn the
 * link into the option selection the product page uses.
 */

// ─── Helpers ──────────────────────────────────────────────────────────────

/**
 * The selection `{ optionName: value }` that picks `variant`, or null when
 * one of the product's options has no value on it.
 */
export const optionsOfVariant = (productOptions = [], variant) => {
  if (!variant || !productOptions?.length) return null;
  const values = (variant.optionValues || []).map(String);
  const selection = {};
  for (const option of productOptions) {
    const value = values.find((candidate) =>
      option?.choices?.some((choice) => String(choice?.name) === candidate),
    );
    if (!value) return null;
    selection[option.optionName] = value;
  }
  return selection;
};

/**
 * The variant a link names with `?variant=<id>` and its selection, or null
 * when the link names none, an unknown one, or one without every option.
 */
export const linkedVariantOf = (
  product,
  search = typeof window === "undefined" ? "" : window.location.search,
) => {
  const variantId = new URLSearchParams(search).get("variant");
  if (!variantId) return null;
  const variant = product?.variants?.find(
    (candidate) => String(candidate?._id) === variantId,
  );
  const selection = optionsOfVariant(product?.productOptions, variant);
  return selection ? { variant, selection } : null;
};
