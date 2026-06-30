import {
  ProductDiscountSelectionStrategy,
} from "../generated/api";

export function cartLinesDiscountsGenerateRun(input) {

  console.error("🔥 FUNCTION RUNNING", JSON.stringify(input.cart.lines));

  const operations = [];

  const lines = input.cart.lines || [];

  for (const line of lines) {
    const attr = line.attribute;

    const isFreebie =
      attr && attr.key === "_aio_freebie" && attr.value === "true";

    if (isFreebie) {
      console.error("🎁 APPLYING 100% DISCOUNT TO", line.id);

      operations.push({
        productDiscountsAdd: {
          candidates: [
            {
              message: "Free Gift",
              targets: [
                {
                  cartLine: {
                    id: line.id,
                  },
                },
              ],
              value: {
                percentage: {
                  value: 100,
                },
              },
            },
          ],
          selectionStrategy: ProductDiscountSelectionStrategy.First,
        },
      });
    }
  }

  if (operations.length === 0) {
    console.error("❌ NO FREEBIE FOUND");
  }

  return {
    operations,
  };
}
