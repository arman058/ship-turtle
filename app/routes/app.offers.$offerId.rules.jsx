import { Page, Layout, Card, FormLayout, Select, TextField, Button, DataTable } from "@shopify/polaris";
import { useLoaderData, Form, redirect } from "react-router";
import db from "../db.server";
import { useState } from "react";

export const loader = async ({ params }) => {
  const offer = await db.offer.findUnique({
    where: { id: params.offerId },
    include: { rules: true },
  });

  if (!offer) throw new Response("Not found", { status: 404 });

  return Response.json({ offer });
};

export const action = async ({ request, params }) => {
  const form = await request.formData();

  const field = form.get("field");
  const operator = form.get("operator");
  const value = form.get("value");

  await db.offerRule.create({
    data: {
      offerId: params.offerId,
      field,
      operator,
      value,
    },
  });

  return redirect(`/app/offers/${params.offerId}/rules`);
};

export default function OfferRulesPage() {
  const { offer } = useLoaderData();
  const [field, setField] = useState("cart_total");
  const [operator, setOperator] = useState(">=");
  const [valueTitle, setValueTitle] = useState("");

  const rows = offer.rules.map(r => [
    r.field,
    r.operator,
    r.value,
    <Form method="post" action={`/app/offers/${offer.id}/rules/delete`} key={r.id}>
      <input type="hidden" name="ruleId" value={r.id} />
      <Button size="slim" destructive submit>Delete</Button>
    </Form>
  ]);

  return (
    <Page title={`Rules for: ${offer.title}`} >
      <Layout>
        <Layout.Section>
          <Card title="Add Rule" sectioned>
            <Form method="post">
              <FormLayout>
                <Select
                  label="Field"
                  name="field"
                  value={field}
                  onChange={setField}
                  options={[
                    { label: "Cart Total", value: "cart_total" },
                    { label: "Item Count", value: "item_count" },
                  ]}
                />

                <Select
                  label="Operator"
                  name="operator"
                  value={operator}
                  onChange={setOperator}
                  options={[
                    { label: ">=", value: ">=" },
                    { label: ">", value: ">" },
                    { label: "==", value: "==" },
                    { label: "<=", value: "<=" },
                    { label: "<", value: "<" },
                  ]}
                />

                <TextField
                  name="value"
                  value={valueTitle}
                  onChange={setValueTitle}
                  label="Value"
                />

                <Button primary submit>Add Rule</Button>
              </FormLayout>
            </Form>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card title="Existing Rules">
            <DataTable
              columnContentTypes={["text","text","text","text"]}
              headings={["Field","Operator","Value","Action"]}
              rows={rows}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
