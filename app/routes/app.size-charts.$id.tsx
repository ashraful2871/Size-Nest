import ProductAssignment from "app/components/ProductAssignment";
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
    },
    assignedProducts,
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

  if (intent === "assign") {
    const selectedIds: string[] =
      safeParse(String(formData.get("selectedIds"))) ?? [];
    const previousIds: string[] =
      safeParse(String(formData.get("previousIds"))) ?? [];

    const toAdd = selectedIds.filter((id) => !previousIds.includes(id));
    const toRemove = previousIds.filter((id) => !selectedIds.includes(id));
    console.log("Age Chilo:", previousIds);
    console.log("Ekhon bachay:", selectedIds);
    console.log("Jog hobe:", toAdd);
    console.log("Sorbe:", toRemove);

    if (toAdd.length > 0) {
      const response = await admin.graphql(
        `#graphql 
        mutation AssignSizeChart ($metafields: [MetafieldsSetInput!]!){
          metafieldsSet(metafields:$metafields){
            metafields  {id}
            userErrors  {field message}
          }
        }
        `,
        {
          variables: {
            metafields: toAdd.map((productId) => ({
              ownerId: productId,
              namespace: "$app",
              key: "size_chart",
              type: "metaobject_reference",
              value: gid,
            })),
          },
        },
      );
      const json = await response.json();
      const userErrors = json.data?.metafieldsSet?.userErrors ?? [];

      if (userErrors.length > 0) {
        return {
          error: userErrors
            .map((e: { message: string }) => e.message)
            .join(", "),
        };
      }
    }

    if (toRemove.length > 0) {
      const response = await admin.graphql(
        `#graphql
        
        mutation UnassignSizeChart($metafields:[MetafieldIdentifierInput!]!){
          
          metafieldsDelete(metafields: $metafields){
            deletedMetafields {ownerId}
            userErrors {field message}
          }
        }
        `,
        {
          variables: {
            metafields: toRemove.map((productId) => ({
              ownerId: productId,
              namespace: "$app",
              key: "size_chart",
            })),
          },
        },
      );
      const json = await response.json();
      const userErrors = json.data?.metafieldsDelete?.userErrors ?? [];
      if (userErrors.length > 0) {
        return {
          error: userErrors
            .map((e: { message: string }) => e.message)
            .join(", "),
        };
      }
    }
    return null;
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
  const { initial, assignedProducts } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <SizeChartForm
      heading={`Edit:${initial.title}`}
      initial={initial}
      error={actionData?.error}
      canDelete
      assignedCount={assignedProducts.length}
    >
      <ProductAssignment products={assignedProducts} />
    </SizeChartForm>
  );
};

export default EditSizeChart;
