import { evaluateCart } from "./models/offerEngine.server";

// Common CORS headers
const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// ✅ Preflight support (important for POST)
export const options = async () => {
  return new Response(null, { headers: corsHeaders });
};

// ✅ GET for testing in browser
export const loader = async () => {
  // Fake cart for testing
  const fakeCart = {
    total_price: 120000, // ₹1200
    items: [{ quantity: 1 }, { quantity: 1 }],
  };

  const result = await evaluateCart(fakeCart);

  return new Response(JSON.stringify(result), {
    headers: corsHeaders,
  });
};

// ✅ POST for real cart from sidecart
export const action = async ({ request }) => {
  const cart = await request.json();
  const result = await evaluateCart(cart);

  return new Response(JSON.stringify(result), {
    headers: corsHeaders,
  });
};
