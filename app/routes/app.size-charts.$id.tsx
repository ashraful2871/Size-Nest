import { SizeChartForm } from "app/components/SizeChartForm";
import { authenticate } from "app/shopify.server";
import { safeParse } from "app/utils";
import { LoaderFunctionArgs, useLoaderData } from "react-router";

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
      unit: getField("unit") ?? "",
      note: getField("note") ?? "",
      headers: chartData?.headers ?? (["Size"] as string[]),
      rows: chartData?.rows ?? ([] as string[]),
    },
  };
};
const EditSizeChart = () => {
  const { initial } = useLoaderData<typeof loader>();
  return (
    <SizeChartForm
      heading={`Edit:${initial.title}`}
      initial={initial}
      canDelete
    />
  );
};

export default EditSizeChart;
