import db from "../db.server";

export const loader = async () => {
  const active = await db.ribbon.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*", // ✅ THIS FIXES CORS
    "Access-Control-Allow-Methods": "GET, OPTIONS",
  };

  if (!active) {
    return new Response(JSON.stringify({ active: false }), { headers });
  }

  return new Response(
    JSON.stringify({
      active: true,
      text: active.text,
      bgColor: active.bgColor,
      textColor: active.textColor,
    }),
    { headers }
  );
};
