import type { ActionFunctionArgs } from "react-router";
import { useActionData } from "react-router";
import { authenticate } from "../shopify.server";
import { SizeChartForm, EMPTY_SIZE_CHART } from "../components/SizeChartForm";

// 🍳 রান্নাঘর: Save চাপলে server এ চলে
export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, redirect } = await authenticate.admin(request);

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "");
  const unit = String(formData.get("unit") ?? "cm");
  const note = String(formData.get("note") ?? "");
  const chartData = String(formData.get("chartData") ?? "");

  if (!title.trim()) {
    return { error: "Title দিতে হবে" };
  }

  const fields = [
    { key: "title", value: title },
    { key: "unit", value: unit },
    { key: "chart_data", value: chartData },
  ];
  if (note) {
    fields.push({ key: "note", value: note });
  }

  const response = await admin.graphql(
    `#graphql
    mutation CreateSizeChart($metaobject: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $metaobject) {
        metaobject { id displayName }
        userErrors { field message }
      }
    }`,
    {
      variables: {
        metaobject: { type: "$app:size_chart", fields },
      },
    },
  );

  const json = await response.json();
  const userErrors = json.data?.metaobjectCreate?.userErrors ?? [];
  if (userErrors.length > 0) {
    return {
      error: userErrors.map((e: { message: string }) => e.message).join(", "),
    };
  }

  return redirect("/app/size-charts");
};

export default function NewSizeChart() {
  const actionData = useActionData<typeof action>();

  return (
    <SizeChartForm
      heading="New size chart"
      initial={EMPTY_SIZE_CHART}
      error={actionData?.error}
    />
  );
}
