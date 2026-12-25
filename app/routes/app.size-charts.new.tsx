import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { useActionData, useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { SizeChartForm, EMPTY_SIZE_CHART } from "../components/SizeChartForm";
import { canCreateChart } from "app/plan.server";
import { safeParse } from "app/utils";
import { syncProductAssignments } from "app/size-chart.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  return { canCreate: await canCreateChart(request) };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, redirect } = await authenticate.admin(request);

  if (!(await canCreateChart(request))) {
    return {
      error:
        "You can only create 1 size chart on the Free plan. Upgrade to Pro from the Plan page to create unlimited size charts.",
    };
  }
  const formData = await request.formData();
  const title = String(formData.get("title") ?? "");
  const unit = String(formData.get("unit") ?? "cm");
  const note = String(formData.get("note") ?? "");
  const chartData = String(formData.get("chartData") ?? "");

  if (!title.trim()) {
    return { error: "Title required" };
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

  const productIds: string[] =
    safeParse(String(formData.get("productIds") ?? "")) ?? [];
  const createdId: string | undefined =
    json.data?.metaobjectCreate?.metaobject?.id;

  if (createdId && productIds.length > 0) {
    const assignError = await syncProductAssignments(
      admin,
      createdId,
      [],
      productIds,
    );
    if (assignError) {
      const numericId = createdId.split("/").pop();
      return redirect(`/app/size-charts/${numericId}`);
    }
  }

  return redirect("/app/size-charts?toast=created");
};

export default function NewSizeChart() {
  const { canCreate } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  const limitMessage = canCreate
    ? undefined
    : "You can only create 1 size chart on the Free plan. Upgrade to Pro from the Plan page to create unlimited size charts.";
  return (
    <SizeChartForm
      heading="New size chart"
      initial={EMPTY_SIZE_CHART}
      error={actionData?.error ?? limitMessage}
    />
  );
}
