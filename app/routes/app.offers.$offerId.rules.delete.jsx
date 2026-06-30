import { redirect } from "react-router";
import db from "../db.server";

export const action = async ({ request }) => {
  const form = await request.formData();
  const ruleId = form.get("ruleId");

  await db.offerRule.delete({
    where: { id: ruleId },
  });

  return redirect(request.headers.get("Referer"));
};
