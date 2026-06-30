import { useState } from "react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Button,
} from "@shopify/polaris";
import { Form, redirect } from "react-router"; // ✅ React Router Form
import db from "../db.server";

export const action = async ({ request }) => {
  const form = await request.formData();

  await db.ribbon.create({
    data: {
      text: form.get("text"),
      bgColor: form.get("bgColor"),
      textColor: form.get("textColor"),
      isActive: false,
    },
  });

  return redirect("/app/ribbons");
};

export default function NewRibbon() {
  const [title, setTitle] = useState("");
  const [bgColor, setBgColor] = useState("#ff0000");
  const [textColor, setTextColor] = useState("#ffffff");

  return (
    <Page title="Create Ribbon">
      <Layout>
        <Layout.Section>
          <Card>
            {/* ✅ THIS IS THE IMPORTANT PART */}
            <Form method="post">
              <FormLayout>
                <TextField
                  name="text"
                  label="Ribbon Text"
                  required
                  value={title}
                  onChange={setTitle}
                />

                <TextField
                  name="bgColor"
                  label="Background Color"
                  type="color"
                  value={bgColor}
                  onChange={setBgColor}
                />

                <TextField
                  name="textColor"
                  label="Text Color"
                  type="color"
                  value={textColor}
                  onChange={setTextColor}
                />

                <Button primary submit>
                  Create Ribbon
                </Button>
              </FormLayout>
            </Form>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
