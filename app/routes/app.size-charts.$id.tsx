import { SizeChartForm } from "app/components/SizeChartForm";
import { authenticate } from "app/shopify.server";
import { safeParse } from "app/utils";
import {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  useActionData,
  useLoaderData,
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

  return {
    initial: {
      title: getField("title") ?? "",
      unit: getField("unit") ?? "cm",
      note: getField("note") ?? "",
      headers: chartData?.headers ?? (["Size"] as string[]),
      rows: chartData?.rows ?? ([] as string[]),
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
    return redirect("/app/size-charts");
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
  return redirect("/app/size-charts");
};

const EditSizeChart = () => {
  const { initial } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <SizeChartForm
      heading={`Edit:${initial.title}`}
      initial={initial}
      error={actionData?.error}
      canDelete
    />
  );
};

export default EditSizeChart;
