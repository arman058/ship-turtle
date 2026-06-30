import { render } from "preact";
import { useState, useEffect } from "preact/hooks";

export default async () => {
  render(<App />, document.body);
};

function App() {
  const { applyMetafieldChange, i18n, data } = shopify;

  const existingValue =
    data?.metafields?.find((m) => m.key === "function-configuration")?.value;

  let initialFreebie = "";
  try {
    initialFreebie = JSON.parse(existingValue || "{}").freebieVariantId || "";
  } catch {}

  const [freebieVariantId, setFreebieVariantId] = useState(initialFreebie);
  const [status, setStatus] = useState("");

  async function onSave() {
    await applyMetafieldChange({
      type: "updateMetafield",
      namespace: "$app:aio-freebie-discount",
      key: "function-configuration",
      value: JSON.stringify({
        freebieVariantId,
      }),
      valueType: "json",
    });

    setStatus("✅ Saved!");
  }

  return (
    <s-function-settings>
      <s-heading>🎁 Freebie Configuration</s-heading>

      <s-section>
        <s-stack gap="base">
          <s-text-field
            label="Freebie Variant GID"
            value={freebieVariantId}
            onChange={(e) => setFreebieVariantId(e.currentTarget.value)}
            placeholder="gid://shopify/ProductVariant/46973424730290"
          />

          <s-button variant="primary" onClick={onSave}>
            Save
          </s-button>

          {status && <s-text>{status}</s-text>}
        </s-stack>
      </s-section>
    </s-function-settings>
  );
}
