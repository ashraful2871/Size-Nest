import {
  useLoaderData,
  useSubmit,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { authenticate } from "../shopify.server";

type ChartNode = {
  referencedBy: { nodes: { referencer: { __typename: string } }[] };
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);

  const response = await admin.graphql(`#graphql
    query SetupStatus {
      shop {
        id
        themeStep: metafield(namespace:"$app",key:"theme_block_added"){value}
      }
      metaobjects(type:"$app:size_chart",first:30){
        nodes{
          referencedBy(first:1){
            nodes {referencer {__typename}}
          }
        }
      }
    }
    
    `);

  const json = await response.json();
  const charts: ChartNode[] = json.data?.metaobjects?.nodes ?? [];
  const hasChart = charts.length > 0;
  const hasAssigned = charts.some((c) =>
    c.referencedBy.nodes.some((n) => n.referencer.__typename === "Product"),
  );

  const themeDone = json.data?.shop?.themeStep?.value === "true";
  const blockId = process.env.SIZE_CHART_BLOCK_ID;
  const editorBase = `https://${session.shop}/admin/themes/current/editor?template=product`;
  const themeEditorUrl = blockId
    ? `${editorBase}&addAppBlockId=${blockId}/size_chart&target=mainSection`
    : editorBase;

  return {
    shopId: json.data?.shop?.id as string,
    steps: { hasChart, hasAssigned, themeDone },
    themeEditorUrl,
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const shopId = String(formData.get("shopId"));

  await admin.graphql(
    `#graphql
    mutation MarkThemeStepDone($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        userErrors { field message }
      }
    }`,
    {
      variables: {
        metafields: [
          {
            ownerId: shopId,
            namespace: "$app",
            key: "theme_block_added",
            type: "boolean",
            value: "true",
          },
        ],
      },
    },
  );
  return null;
};

function SetupStep({
  number,
  done,
  title,
  description,
  children,
}: {
  number: number;
  done: boolean;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "12px 0" }}>
      <div
        aria-hidden="true"
        style={{
          flexShrink: 0,
          width: 24,
          height: 24,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 12,
          fontWeight: 600,
          background: done ? "#303030" : "transparent",
          color: done ? "#fff" : "#616161",
          border: done ? "none" : "1.5px dashed #8a8a8a",
        }}
      >
        {done ? "✓" : number}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontWeight: 600,
            textDecoration: done ? "line-through" : "none",
            color: done ? "#616161" : "inherit",
          }}
        >
          {title}
          <span className="sr-only">{done ? " (completed)" : ""}</span>
        </div>
        {!done && (
          <>
            <div style={{ color: "#616161", margin: "4px 0 8px" }}>
              {description}
            </div>
            {children}
          </>
        )}
      </div>
    </div>
  );
}
export default function Index() {
  const { shopId, steps, themeEditorUrl } = useLoaderData<typeof loader>();
  const submit = useSubmit();

  const doneCount = [steps.hasChart, steps.hasAssigned, steps.themeDone].filter(
    Boolean,
  ).length;
  const allDone = doneCount === 3;

  const openThemeEditor = () => {
    window.open(themeEditorUrl, "_blank");
  };

  const markThemeDone = () => {
    submit({ shopId }, { method: "post" });
  };

  return (
    <s-page heading="Welcome to SizeNest">
      {allDone ? (
        <s-banner tone="success">
          You&apos;re all set! 🎉 Shoppers can now see your size guides on
          product pages.
        </s-banner>
      ) : (
        <s-section heading="Get started with SizeNest">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 8,
            }}
          >
            <div
              role="progressbar"
              aria-valuenow={doneCount}
              aria-valuemin={0}
              aria-valuemax={3}
              aria-label="Setup progress"
              style={{
                flex: 1,
                height: 6,
                background: "#e3e3e3",
                borderRadius: 999,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(doneCount / 3) * 100}%`,
                  height: "100%",
                  background: "#303030",
                  borderRadius: 999,
                  transition: "width 300ms ease",
                }}
              />
            </div>
            <span
              style={{ fontSize: 13, color: "#616161", whiteSpace: "nowrap" }}
            >
              {doneCount} of 3 done
            </span>
          </div>

          <SetupStep
            number={1}
            done={steps.hasChart}
            title="Create your first size chart"
            description="Add your sizes and measurements, or start from a template."
          >
            <s-button variant="primary" href="/app/size-charts/new">
              Create size chart
            </s-button>
          </SetupStep>

          <SetupStep
            number={2}
            done={steps.hasAssigned}
            title="Assign it to products"
            description="Open a size chart and choose which products should show it."
          >
            <s-button href="/app/size-charts">Go to size charts</s-button>
          </SetupStep>

          <SetupStep
            number={3}
            done={steps.themeDone}
            title="Add the Size guide to your product page"
            description="We'll open your theme editor with the Size guide already added. Just click Save."
          >
            <s-stack direction="inline" gap="base">
              <s-button variant="primary" onClick={openThemeEditor}>
                Add to theme ↗
              </s-button>
              <s-button variant="tertiary" onClick={markThemeDone}>
                I&apos;ve added it
              </s-button>
            </s-stack>
          </SetupStep>
        </s-section>
      )}

      <s-section heading="Quick links">
        <s-stack direction="inline" gap="base">
          <s-button href="/app/size-charts">Manage size charts</s-button>
          <s-button href="/app/size-charts/new">Create size chart</s-button>
        </s-stack>
      </s-section>
    </s-page>
  );
}
