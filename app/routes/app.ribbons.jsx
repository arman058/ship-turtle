import {
  Page,
  Layout,
  Card,
  Button,
  DataTable,
  Badge,
  InlineStack,
} from "@shopify/polaris";
import { redirect, useLoaderData, Form, useNavigate, Outlet } from "react-router";

import {
  getRibbons,
  enableRibbon,
  disableAllRibbons,
  deleteRibbon,
} from "./models/Ribbon.server";

// ================= LOADER =================
export const loader = async () => {
  const ribbons = await getRibbons();
  return Response.json({ ribbons });
};

// ================= ACTION =================
export const action = async ({ request }) => {
  const form = await request.formData();
  const actionType = form.get("_action");
  const id = form.get("id"); // STRING ID

  if (actionType === "enable" && id) {
    await enableRibbon(id);
  }

  if (actionType === "delete" && id) {
    await deleteRibbon(id);
  }

  if (actionType === "disableAll") {
    await disableAllRibbons();
  }

  return redirect("/app/ribbons");
};

// ================= PAGE =================
export default function RibbonsPage() {
  const { ribbons } = useLoaderData();
  const navigate = useNavigate();

  const rows = ribbons.map((r) => [
    r.text,
    <div style={{ background: r.bgColor, color: r.textColor, padding: 5 }}>
      Preview
    </div>,

    // ✅ ONLY BADGE CHANGE
    r.isActive ? (
      <Badge tone="success">Active</Badge>
    ) : (
      <Badge>Inactive</Badge>
    ),

    <InlineStack gap="200">
      {/* ENABLE */}
      <Form method="post">
        <input type="hidden" name="id" value={String(r.id)} />
        <input type="hidden" name="_action" value="enable" />
        <Button size="slim" submit>
          Enable
        </Button>
      </Form>

      {/* DELETE */}
      <Form method="post">
        <input type="hidden" name="id" value={String(r.id)} />
        <input type="hidden" name="_action" value="delete" />
        <Button size="slim" destructive submit>
          Delete
        </Button>
      </Form>
    </InlineStack>,
  ]);

  return (
    <Page title="Ribbons">
      <Layout>
        <Layout.Section>
          <Card>
            <InlineStack gap="300">
              <Button primary onClick={() => navigate("/app/ribbons/new")}>
                Create Ribbon
              </Button>

              {/* DISABLE ALL */}
              <Form method="post">
                <input type="hidden" name="_action" value="disableAll" />
                <Button destructive submit>
                  Disable All Ribbons
                </Button>
              </Form>
            </InlineStack>

            <div style={{ marginTop: 20 }}>
              <DataTable
                columnContentTypes={["text", "text", "text", "text"]}
                headings={["Text", "Preview", "Status", "Actions"]}
                rows={rows}
              />
            </div>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Outlet />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
