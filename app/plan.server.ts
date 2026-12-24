import { authenticate, PRO_PLAN } from "./shopify.server";

export const FREE_CHART_LIMIT = 1;

export const BILLING_ENABLED = process.env.BILLING_ENABLED === "true";

export const canCreateChart = async (request: Request) => {
  if (!BILLING_ENABLED) return true;

  const { admin, billing } = await authenticate.admin(request);

  const { hasActivePayment } = await billing.check({
    plans: [PRO_PLAN],
    isTest: true,
  });
  if (hasActivePayment) return true;

  const response = await admin.graphql(
    `#graphql
    
    query CountCharts($limit:Int!){
        metaobjects(type: "$app:size_chart",first:$limit){

            nodes {id}
        }
    }

    `,
    {
      variables: { limit: FREE_CHART_LIMIT },
    },
  );

  const json = await response.json();

  const count = json.data?.metaobjects?.nodes?.length ?? 0;

  return count < FREE_CHART_LIMIT;
};
