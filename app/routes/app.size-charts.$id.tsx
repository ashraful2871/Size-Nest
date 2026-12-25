import { SizeChartForm } from "app/components/SizeChartForm";
import { useToastFromUrl } from "app/hooks/useToastFromUrl";
import { canCreateChart } from "app/plan.server";
import { authenticate } from "app/shopify.server";
import { createSizeChart, syncProductAssignments } from "app/size-chart.server";
import { safeParse } from "app/utils";
import {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  useActionData,
  useLoaderData,
  useParams,
} from "react-router";

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  const gid = `gid://shopify/Metaobject/${params.id}`;

  const response = await admin.graphql(
    `#graphql
    query SizeChart($id: ID!){
        metaobject(id: $id){
            id
            fields {key value}
            referencedBy(first:50){
              nodes {
                referencer {
                  ... on Product {id title}
                }
              }
            }
        }
    }`,
    { variables: { id: gid } },
  );

  const json = await response.json();
  const metaObject = json.data?.metaobject;

  if (!metaObject) {
    throw new Response("Size chart not found", { status: 404 });
  }

  const getField = (key: string) =>
    metaObject.fields.find((f: { key: string; value: string }) => f.key === key)
      ?.value ?? null;
  const chartData = safeParse(getField("chart_data"));

  type Referencer = { id?: string; title?: string };
  const assignedProducts = (metaObject.referencedBy?.nodes ?? [])
    .map((n: { referencer: Referencer }) => n.referencer)
    .filter((r: Referencer) => r.id && r.title)
    .map((r: Referencer) => ({ id: r.id!, title: r.title! }));

  return {
    initial: {
      title: getField("title") ?? "",
      unit: getField("unit") ?? "cm",
      note: getField("note") ?? "",
      headers: chartData?.headers ?? (["Size"] as string[]),
      rows: chartData?.rows ?? ([] as string[]),
      products: assignedProducts,
    },
  };
};

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const { admin, redirect } = await authenticate.admin(request);

  const gid = `gid://shopify/Metaobject/${params.id}`;

  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "delete") {
    const response = await admin.graphql(
      `#graphql 
      mutation DeleteSizeChart ($id:ID!){
                metaobjectDelete(id: $id){
                    deletedId
                    userErrors {field message}

                }
            }

        `,
      {
        variables: {
          id: gid,
        },
      },
    );
    const json = await response.json();
    const userError = json.data?.metaobjectDelete?.userErrors ?? [];
    if (userError.length > 0) {
      return {
        error: userError.map((e: { message: string }) => e.message).join(", "),
      };
    }
    return redirect("/app/size-charts?toast=deleted");
  }

  if (intent === "duplicate") {
    if (!(await canCreateChart(request))) {
      return { error: "Upgrade to Pro to create more size charts." };
    }
    const response = await admin.graphql(
      `#graphql
    query SourceChart($id: ID!) {
      metaobject(id: $id) { fields { key value } }
    }`,
      { variables: { id: gid } },
    );
    const json = await response.json();
    const sourceFields: { key: string; value: string }[] =
      json.data?.metaobject?.fields ?? [];
    const get = (key: string) =>
      sourceFields.find((f) => f.key === key)?.value ?? null;

    const fields = [
      { key: "title", value: `${get("title") ?? "Size chart"} (copy)` },
      { key: "unit", value: get("unit") ?? "cm" },
      {
        key: "chart_data",
        value:
          get("chart_data") ?? JSON.stringify({ headers: ["Size"], rows: [] }),
      },
    ];
    const note = get("note");
    if (note) fields.push({ key: "note", value: note });

    const result = await createSizeChart(admin, fields);
    if (result.error || !result.id) {
      return { error: result.error ?? "Could not duplicate this size chart." };
    }

    const newId = result.id.split("/").pop();
    return redirect(`/app/size-charts/${newId}?toast=duplicated`);
  }
  if (intent === "assign") {
    const productIds: string[] =
      safeParse(String(formData.get("productIds") ?? "")) ?? [];
    const previousIds: string[] =
      safeParse(String(formData.get("previousProductIds") ?? "")) ?? [];

    const assignError = await syncProductAssignments(
      admin,
      gid,
      previousIds,
      productIds,
    );
    if (assignError) {
      return { error: assignError };
    }

    return redirect("/app/size-charts?toast=saved");
  }
  const title = String(formData.get("title") ?? "");
  const unit = String(formData.get("unit") ?? "cm");
  const note = String(formData.get("note") ?? "");
  const chartData = String(formData.get("chartData") ?? "");

  if (!title.trim()) {
    return { error: "Title is required" };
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
    mutation UpdateSizeChart($id:ID!, $metaobject:MetaobjectUpdateInput!){

        metaobjectUpdate(id:$id,metaobject:$metaobject){
            metaobject {id}
            userErrors {field message}
        }
    }

    `,
    {
      variables: { id: gid, metaobject: { fields } },
    },
  );
  const json = await response.json();
  const userErrors = json.data?.metaobjectUpdate?.userErrors ?? [];

  if (userErrors.length > 0) {
    return {
      error: userErrors.map((e: { message: string }) => e.message).join(", "),
    };
  }
  return redirect("/app/size-charts?toast=saved");
};

const EditSizeChart = () => {
  const { initial } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { id } = useParams();
  useToastFromUrl();

  return (
    <SizeChartForm
      key={id}
      heading={`Edit:${initial.title}`}
      initial={initial}
      error={actionData?.error}
      canDelete
      assignedCount={initial.products.length}
    ></SizeChartForm>
  );
};

export default EditSizeChart;
