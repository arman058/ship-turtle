import { Page, Layout, Card, Button, DataTable, Box, BlockStack, InlineStack, Text } from "@shopify/polaris";
import { Outlet, useLoaderData, useNavigate, Form, redirect} from "react-router";
import db from "../db.server";

export const loader = async () => {
  const offers = await db.offer.findMany({ orderBy: { createdAt: "desc" } });
  return Response.json({ offers });
};

export const action = async ({ request }) => {
  const form = await request.formData();
  const intent = form.get("intent");
  const offerId = form.get("offerId");

  console.log("ACTION:", intent, offerId);

  // 🗑️ DELETE OFFER
  if (intent === "delete") {
    await db.offer.delete({
      where: { id: offerId },
    });
    return redirect("/app/offers");
  }

  // 🔁 TOGGLE OFFER
  if (intent === "toggle") {
    const offer = await db.offer.findUnique({ where: { id: offerId } });
    if (!offer) return null;

    if (!offer.isActive) {
      // Disable all offers of same type
      await db.offer.updateMany({
        where: {
          type: offer.type,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      });
    }

    // Toggle this one
    await db.offer.update({
      where: { id: offer.id },
      data: { isActive: !offer.isActive },
    });

    return null;
  }

  return null;
};

export default function OffersPage() {
  const { offers } = useLoaderData();
  const navigate = useNavigate();

  const rows = offers.map(o => [
    o.title,
    o.type,
    o.priority,
    o.isActive ? "Active" : "Disabled",
    <InlineStack gap="200" key={o.id}>
      {/* Enable / Disable */}
      <Form method="post">
        <input type="hidden" name="intent" value="toggle" />
        <input type="hidden" name="offerId" value={o.id} />
        <Button size="slim" submit tone={o.isActive ? "critical" : "success"}>
          {o.isActive ? "Disable" : "Enable"}
        </Button>
      </Form>

      {/* Rules */}
      <Button size="slim" onClick={() => navigate(`/app/offers/${o.id}/rules`)}>
        Rules
      </Button>

      {/* Delete */}
      <Form method="post" onSubmit={(e) => {
        if (!confirm("Are you sure you want to delete this offer?")) {
          e.preventDefault();
        }
      }}>
        <input type="hidden" name="intent" value="delete" />
        <input type="hidden" name="offerId" value={o.id} />
        <Button size="slim" destructive submit>
          Delete
        </Button>
      </Form>
    </InlineStack>
  ]);

  return (
    <Page title="Offers" fullWidth>
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            <Card>
              <Box padding="400" borderBlockEndWidth="025" borderColor="border-subdued">
                <InlineStack align="space-between">
                  <Text variant="headingMd" as="h2">All Offers</Text>
                  <Button primary onClick={() => navigate("/app/offers/new")}>
                    Create Offer
                  </Button>
                </InlineStack>
              </Box>

              <DataTable
                columnContentTypes={["text", "text", "numeric", "text", "text"]}
                headings={["Title", "Type", "Priority", "Status", "Actions"]}
                rows={rows}
                hoverable
              />
            </Card>

            <Outlet />
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
