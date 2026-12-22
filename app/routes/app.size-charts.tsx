import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs, useLoaderData } from "react-router";

type MetaobjectNode = {
  id: string;
  displayName: string;
  fields: { key: string; value: string | null }[];
};

const safeParse = (value: string | null) => {
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const response = await admin.graphql(`#graphql
    
    query SizeCharts {
        metaobjects(type:"$app:size_chart", first:50){
            nodes {
                id displayName fields { key value}
            }
        }
    }
    `);

  const json = await response.json();
  console.log(JSON.stringify(json, null, 2));

  const nodes: MetaobjectNode[] = json.data?.metaobjects?.nodes ?? [];

  const sizeCharts = nodes.map((node) => {
    const getField = (key: string) =>
      node.fields.find((f) => f.key === key)?.value ?? null;

    const chartData = safeParse(getField("chart_data"));
    return {
      id: node.id,
      title: node.displayName,
      unit: getField("unit") ?? "_",
      rowCount: chartData?.rows?.length ?? 0,
    };
  });
  return { sizeCharts };
};

export default function SizeCharts() {
  const { sizeCharts } = useLoaderData<typeof loader>();
  console.log(sizeCharts);

  return (
    <s-page heading="Size Charts">
      <s-section>
        <s-table>
          <s-table-header-row>
            <s-table-header listSlot="primary">Title</s-table-header>
            <s-table-header>Unit</s-table-header>
            <s-table-header format="numeric">Sizes</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {sizeCharts.map((chart) => (
              <s-table-row key={chart.id}>
                <s-table-cell>{chart.title}</s-table-cell>
                <s-table-cell>{chart.unit}</s-table-cell>
                <s-table-cell>{chart.rowCount}</s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
      </s-section>
    </s-page>
  );
}
