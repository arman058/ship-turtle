import db from "../../db.server";

/**
 * cart = Shopify cart object
 */
export async function evaluateCart(cart) {
  const offers = await db.offer.findMany({
    where: { isActive: true },
    include: { rules: true },
    orderBy: { priority: "desc" },
  });

  const result = {
    banners: [],
    freebies: [],
    discounts: [],
    bogo: [],
    upsells: [],
  };

  for (const offer of offers) {
    console.log("OFFER:", offer.type, offer.freebieVariantId, offer.rules);
    const match = doesOfferMatchCart(offer, cart);
    if (!match) continue;

    if (offer.type === "BOGO") {
      result.bogo.push(offer);
      result.banners.push({
        type: "bogo",
        text: "To claim BOGO offer, keep both products in cart."
      });
    }

  if (offer.type === "FREEBIE" && offer.freebieVariantId) {
  result.freebies.push({
    variantId: offer.freebieVariantId
  });

  if (offer.showBanner) {
    result.banners.push({
      type: "freebie",
      text: "You unlocked a free gift!"
    });
  }
  console.log("MATCH RESULT:", match);

}



    if (offer.type === "DISCOUNT") {
      result.discounts.push(offer);
    }
  }

  return result;
}

function doesOfferMatchCart(offer, cart) {
  for (const rule of offer.rules) {
    if (!evaluateRule(rule, cart)) {
      return false;
    }
  }
  return true;
}

function evaluateRule(rule, cart) {
  const cartTotal = cart.total_price / 100;

  if (rule.field === "cart_total") {
    const target = Number(rule.value);

    if (rule.operator === ">=") return cartTotal >= target;
    if (rule.operator === ">") return cartTotal > target;
    if (rule.operator === "<=") return cartTotal <= target;
    if (rule.operator === "<") return cartTotal < target;
  }

  if (rule.field === "item_count") {
    const count = cart.items.reduce((s, i) => s + i.quantity, 0);
    const target = Number(rule.value);

    if (rule.operator === ">=") return count >= target;
    if (rule.operator === ">") return count > target;
  }

  return false;
}
