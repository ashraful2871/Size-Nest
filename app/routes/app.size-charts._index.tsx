import { authenticate } from "app/shopify.server";
import { safeParse } from "app/utils";
import { useEffect } from "react";
import {
  LoaderFunctionArgs,
  useLoaderData,
  useSearchParams,
} from "react-router";

type MetaobjectNode = {
  id: string;
  displayName: string;
  fields: { key: string; value: string | null }[];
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
      numericId: node.id.split("/").pop(),
      title: node.displayName,
      unit: getField("unit") ?? "_",
      rowCount: chartData?.rows?.length ?? 0,
    };
  });
  return { sizeCharts };
};

const TOAST_MESSAGES: Record<string, string> = {
  created: "Size chart created",
  saved: "Size chart saved",
  deleted: "Size chart deleted",
};

export default function SizeCharts() {
  const { sizeCharts } = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const key = searchParams.get("toast");
    if (key && TOAST_MESSAGES[key]) {
      shopify.toast.show(TOAST_MESSAGES[key]);
      searchParams.delete("toast");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  return (
    <s-page heading="Size Charts">
      <s-button
        slot="primary-action"
        variant="primary"
        href="/app/size-charts/new"
      >
        Create size chart
      </s-button>

      <s-section>
        {sizeCharts.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 16,
              padding: "48px 16px",
            }}
          >
            <img
              src="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
              alt=""
              style={{ width: 200, maxWidth: "100%" }}
            />
            <s-heading>Create your first size chart</s-heading>
            <div style={{ maxWidth: 420 }}>
              <s-paragraph>
                Help shoppers pick the right size and reduce returns. Build a
                chart, assign it to products, and it shows on your product
                pages.
              </s-paragraph>
            </div>
            <s-button variant="primary" href="/app/size-charts/new">
              Create size chart
            </s-button>
          </div>
        ) : (
          <s-table>
            <s-table-header-row>
              <s-table-header listSlot="primary">Title</s-table-header>
              <s-table-header>Unit</s-table-header>
              <s-table-header format="numeric">Sizes</s-table-header>
            </s-table-header-row>
            <s-table-body>
              {sizeCharts.map((chart) => (
                <s-table-row key={chart.id}>
                  <s-table-cell>
                    <s-link href={`/app/size-charts/${chart.numericId}`}>
                      {chart.title}
                    </s-link>
                  </s-table-cell>
                  <s-table-cell>
                    <s-badge>{chart.unit}</s-badge>
                  </s-table-cell>
                  <s-table-cell>{chart.rowCount}</s-table-cell>
                </s-table-row>
              ))}
            </s-table-body>
          </s-table>
        )}
      </s-section>
    </s-page>
  );
}
