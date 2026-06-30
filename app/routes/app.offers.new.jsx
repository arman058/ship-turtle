import { useState, useEffect } from "react";
import {
  Page, Layout, Card, FormLayout, TextField, Button,
  Select, BlockStack, Modal, ResourceList, Thumbnail, Text
} from "@shopify/polaris";
import { Outlet, Form , redirect} from "react-router";
import db from "../db.server";

export const action = async ({ request }) => {
  const form = await request.formData();

  const title = form.get("title");
  const type = form.get("type");
  const priority = Number(form.get("priority"));
  const freebieVariantId = form.get("freebieVariantId");

  await db.offer.create({
    data: {
      title,
      type,
      priority,
      isActive: false,
      freebieVariantId: freebieVariantId || null,
    },
  });

  return redirect("/app/offers");
};

export default function NewOffer() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("BOGO");
  const [priority, setPriority] = useState("1");

  const [pickerOpen, setPickerOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);

  // Load products when modal opens
  useEffect(() => {
    if (!pickerOpen) return;

    fetch("/api/shopify-products")
      .then(r => r.json())
      .then(data => {
        setProducts(data.products || []);
      });
  }, [pickerOpen]);

  return (
    <Page
      title="Create Offer"
      backAction={{ content: "Offers", url: "/app/offers" }}
    >
      <Layout>
        <Layout.Section>
          <Card>
            <Form method="post">
              <BlockStack gap="500">
                <FormLayout>
                  <TextField
                    label="Offer Title"
                    name="title"
                    value={title}
                    onChange={setTitle}
                    autoComplete="off"
                  />

                  <Select
                    label="Offer Type"
                    name="type"
                    options={[
                      { label: "BOGO", value: "BOGO" },
                      { label: "FREEBIE", value: "FREEBIE" },
                      { label: "DISCOUNT", value: "DISCOUNT" },
                      { label: "BUNDLE", value: "BUNDLE" },
                    ]}
                    value={type}
                    onChange={setType}
                  />

                  <TextField
                    label="Priority"
                    name="priority"
                    type="number"
                    value={priority}
                    onChange={setPriority}
                  />

                  {type === "FREEBIE" && (
                    <Card>
                      <BlockStack gap="300">
                        <Text variant="headingSm">Freebie Product</Text>

                        {selectedVariant ? (
                          <Text>
                            Selected: {selectedVariant.productTitle} - {selectedVariant.title}
                          </Text>
                        ) : (
                          <Text>No product selected</Text>
                        )}

                        <Button onClick={() => setPickerOpen(true)}>
                          Select Free Product
                        </Button>

                        {/* Hidden input */}
                        <input
                          type="hidden"
                          name="freebieVariantId"
                          value={selectedVariant?.id || ""}
                        />
                      </BlockStack>
                    </Card>
                  )}

                  <Button variant="primary" submit size="large">
                    Create Offer
                  </Button>
                </FormLayout>
              </BlockStack>
            </Form>
          </Card>

          <Outlet />
        </Layout.Section>
      </Layout>

      {/* PRODUCT PICKER MODAL */}
      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Select Free Product"
        large
      >
        <Modal.Section>
          {products.map(p => (
            <Card key={p.id} sectioned>
              <Text variant="headingSm">{p.title}</Text>

              {p.variants.edges.map(v => (
                <div
                  key={v.node.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 8,
                    padding: 8,
                    border: "1px solid #eee",
                    borderRadius: 6
                  }}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    {v.node.image?.originalSrc && (
                      <img src={v.node.image.originalSrc} width="40" />
                    )}
                    <div>
                      <div>{v.node.title}</div>
                      <div style={{ fontSize: 12, color: "#666" }}>₹{v.node.price}</div>
                    </div>
                  </div>

                  <Button
                    size="slim"
                    onClick={() => {
                      setSelectedVariant({
                        id: v.node.id,
                        title: v.node.title,
                        productTitle: p.title,
                      });
                      setPickerOpen(false);
                    }}
                  >
                    Select
                  </Button>
                </div>
              ))}
            </Card>
          ))}
        </Modal.Section>
      </Modal>
    </Page>
  );
}
