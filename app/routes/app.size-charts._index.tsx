import { useToastFromUrl } from "app/hooks/useToastFromUrl";
import { authenticate } from "app/shopify.server";
import { safeParse } from "app/utils";
import { useMemo, useState } from "react";
import { LoaderFunctionArgs, useLoaderData } from "react-router";

type MetaobjectNode = {
  id: string;
  displayName: string;
  updatedAt: string;
  fields: { key: string; value: string | null }[];
  referencedBy: {
    nodes: { referencer: { __typename: string } }[];
    pageInfo: { hasNextPage: boolean };
  };
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  try {
    const response = await admin.graphql(`#graphql
    
    query SizeCharts {
        metaobjects(type: "$app:size_chart", first: 50, sortKey: "updated_at", reverse: true){
            nodes {
                id 
                displayName 
                updatedAt 
                fields { key value}
                referencedBy (first:20){
                  nodes {referencer {__typename}}
                  pageInfo {hasNextPage}
                }
            }
        }
    }
    `);

    const json = await response.json();
    // console.log(JSON.stringify(json, null, 2));

    const nodes: MetaobjectNode[] = json.data?.metaobjects?.nodes ?? [];

    const sizeCharts = nodes.map((node) => {
      const getField = (key: string) =>
        node.fields.find((f) => f.key === key)?.value ?? null;

      const chartData = safeParse(getField("chart_data"));
      const productCount = node.referencedBy.nodes.filter(
        (n) => n.referencer.__typename === "Product",
      ).length;
      return {
        id: node.id,
        numericId: node.id.split("/").pop(),
        title: node.displayName,
        unit: getField("unit") ?? "_",
        rowCount: chartData?.rows?.length ?? 0,
        productCount,
        hasMoreProducts: node.referencedBy.pageInfo.hasNextPage,
        updatedAt: node.updatedAt,
      };
    });
    return { sizeCharts, loadError: null };
  } catch (error) {
    console.error("Failed to load size charts:", error);
    return {
      sizeCharts: [],
      loadError: "We couldn't load your size charts. Please refresh the page.",
    };
  }
};

export default function SizeCharts() {
  const { sizeCharts, loadError } = useLoaderData<typeof loader>();
  const [query, setQuery] = useState("");
  useToastFromUrl();

  const visibleCharts = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return sizeCharts;
    return sizeCharts.filter((c) => c.title.toLocaleLowerCase().includes(q));
  }, [query, sizeCharts]);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
      new Date(iso),
    );

  return (
    <s-page heading="Size Charts">
      <s-button
        slot="primary-action"
        variant="primary"
        href="/app/size-charts/new"
      >
        Create size chart
      </s-button>
      {loadError && <s-banner tone="critical">{loadError}</s-banner>}
      <s-section>
        {sizeCharts.length === 0 && !loadError ? (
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
          <>
            <s-text-field
              label="Search size charts"
              labelAccessibilityVisibility="exclusive"
              placeholder="Search size charts"
              icon="search"
              value={query}
              onInput={(e) => setQuery(e.currentTarget.value)}
            />

            {visibleCharts.length === 0 ? (
              <s-paragraph>
                No size charts match &quot;{query}&quot;.
              </s-paragraph>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header listSlot="primary">Title</s-table-header>
                  <s-table-header>Unit</s-table-header>
                  <s-table-header format="numeric">Sizes</s-table-header>
                  <s-table-header format="numeric">Products</s-table-header>
                  <s-table-header>Updated</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {visibleCharts.map((chart) => (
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
                      <s-table-cell>
                        {chart.productCount === 0
                          ? "—"
                          : `${chart.productCount}${chart.hasMoreProducts ? "+" : ""}`}
                      </s-table-cell>
                      <s-table-cell>{formatDate(chart.updatedAt)}</s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </>
        )}
      </s-section>
    </s-page>
  );
}
