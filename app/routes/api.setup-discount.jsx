import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  // 1. Get function list
  const functionsQuery = `#graphql
    query {
      shopifyFunctions(first: 20) {
        nodes {
          id
          title
        }
      }
    }
  `;

  const functionsRes = await admin.graphql(functionsQuery);
  const functionsData = await functionsRes.json();

  const freebieFunction = functionsData.data.shopifyFunctions.nodes.find(
    f => f.title.toLowerCase().includes("aio") || f.title.toLowerCase().includes("freebie")
  );

  if (!freebieFunction) {
    return new Response("❌ Function not found", { status: 500 });
  }

  const functionId = freebieFunction.id;

  // 2. Create discount
  const createMutation = `#graphql
  mutation {
    discountAutomaticAppCreate(
      automaticAppDiscount: {
        title: "ShopLift Freebie Engine"
        functionId: "${functionId}"
        startsAt: "2024-01-01T00:00:00Z"
        discountClasses: [PRODUCT]
      }
    ) {
      userErrors {
        field
        message
      }
      automaticAppDiscount {
        title
        status
      }
    }
  }
`;


  const createRes = await admin.graphql(createMutation);
  const createData = await createRes.json();

  console.log("DISCOUNT RESULT:", JSON.stringify(createData, null, 2));

  return new Response("✅ Discount create attempted");
};
