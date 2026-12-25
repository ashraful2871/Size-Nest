import {
  useLoaderData,
  useSubmit,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { authenticate } from "../shopify.server";

const SUPPORT_EMAIL = "support@example.com";

type ChartNode = {
  id: string;
  displayName: string;
  updatedAt: string;
  referencedBy: { nodes: { referencer: { __typename: string } }[] };
};

type ProductNode = {
  id: string;
  title: string;
  featuredMedia: { preview: { image: { url: string } | null } | null } | null;
  sizeChart: { id: string } | null;
};

// ==================== LOADER ====================
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);

  const response = await admin.graphql(`#graphql
    query HomeData {
      shop {
        id
        themeStep: metafield(namespace: "$app", key: "theme_block_added") { value }
      }
      metaobjects(type: "$app:size_chart", first: 50, sortKey: "updated_at", reverse: true) {
        nodes {
          id
          displayName
          updatedAt
          referencedBy(first: 1) {
            nodes { referencer { __typename } }
          }
        }
      }
      productsCount { count }
      products(first: 100, sortKey: UPDATED_AT, reverse: true) {
        nodes {
          id
          title
          featuredMedia { preview { image { url } } }
          sizeChart: metafield(namespace: "$app", key: "size_chart") { id }
        }
        pageInfo { hasNextPage }
      }
    }`);
  const json = await response.json();

  const charts: ChartNode[] = json.data?.metaobjects?.nodes ?? [];
  const products: ProductNode[] = json.data?.products?.nodes ?? [];

  // ---------- Setup ----------
  const hasChart = charts.length > 0;
  const hasAssigned = charts.some((c) =>
    c.referencedBy.nodes.some((n) => n.referencer.__typename === "Product"),
  );
  const themeDone = json.data?.shop?.themeStep?.value === "true";

  // ---------- Coverage ----------
  const covered = products.filter((p) => p.sizeChart).length;
  const missing = products.filter((p) => !p.sizeChart);
  const coverage = products.length
    ? Math.round((covered / products.length) * 100)
    : 0;

  // ---------- Theme editor link ----------
  const blockId = process.env.SIZE_CHART_BLOCK_ID;
  const editorBase = `https://${session.shop}/admin/themes/current/editor?template=product`;
  const themeEditorUrl = blockId
    ? `${editorBase}&addAppBlockId=${blockId}/size_chart&target=mainSection`
    : editorBase;

  return {
    shopId: json.data?.shop?.id as string,
    steps: { hasChart, hasAssigned, themeDone },
    themeEditorUrl,
    stats: {
      chartCount: charts.length,
      unusedCount: charts.filter((c) => c.referencedBy.nodes.length === 0)
        .length,
      totalProducts: json.data?.productsCount?.count ?? products.length,
      checkedProducts: products.length,
      covered,
      coverage,
      isSample: Boolean(json.data?.products?.pageInfo?.hasNextPage),
    },
    missingProducts: missing.slice(0, 5).map((p) => ({
      id: p.id,
      numericId: p.id.split("/").pop(),
      title: p.title,
      imageUrl: p.featuredMedia?.preview?.image?.url ?? null,
    })),
    missingCount: missing.length,
    recentCharts: charts.slice(0, 5).map((c) => ({
      id: c.id,
      numericId: c.id.split("/").pop(),
      title: c.displayName,
      updatedAt: c.updatedAt,
      inUse: c.referencedBy.nodes.length > 0,
    })),
  };
};

// ==================== ACTION: "I've added it" ====================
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

// ==================== Helpers ====================
// "2 hours ago", "yesterday", "3 days ago"
function timeAgo(iso: string) {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return rtf.format(Math.round(seconds / size), unit);
    }
  }
  return "just now";
}

// ==================== Small components ====================
function CoverageRing({ percent }: { percent: number }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
      <circle
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke="#ececec"
        strokeWidth="7"
      />
      <circle
        className="sh-ring"
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke={percent === 100 ? "#29845a" : "#1c1c1a"}
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 36 36)"
      />
      <text
        x="36"
        y="41"
        textAnchor="middle"
        fontSize="15"
        fontWeight="600"
        fill="#1c1c1a"
      >
        {percent}%
      </text>
    </svg>
  );
}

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
    <div className="sh-step">
      <div
        className={`sh-step-dot ${done ? "is-done" : ""}`}
        aria-hidden="true"
      >
        {done ? "✓" : number}
      </div>
      <div style={{ flex: 1 }}>
        <div className={`sh-step-title ${done ? "is-done" : ""}`}>
          {title}
          {done && <span className="sh-visually-hidden"> (completed)</span>}
        </div>
        {!done && (
          <>
            <div className="sh-muted" style={{ margin: "4px 0 8px" }}>
              {description}
            </div>
            {children}
          </>
        )}
      </div>
    </div>
  );
}

function HomeStyles() {
  return (
    <style>{`
      .sh-wrap {
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
      .sh-muted { color: #616161; font-size: 13px; }
      .sh-visually-hidden {
        position: absolute; width: 1px; height: 1px; overflow: hidden;
        clip: rect(0 0 0 0); white-space: nowrap;
      }

      /* ---------- Stat cards ---------- */
    .sh-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
      .sh-card {
        background: #fff;
        border: 1px solid #e3e3e3;
        border-radius: 14px;
        padding: 18px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      }
      .sh-card-label { font-size: 13px; color: #616161; margin-bottom: 6px; }
      .sh-big { font-size: 32px; font-weight: 650; line-height: 1.1; }
      .sh-coverage { display: flex; align-items: center; gap: 14px; }
      .sh-ring { transition: stroke-dashoffset 600ms ease; }
      .sh-badge {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 500;
      }
      .sh-badge--ok { background: #e3f5ea; color: #1a6b43; }
      .sh-badge--todo { background: #fff4d6; color: #7a5600; }

      /* ---------- Two lists ---------- */
   .sh-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(260px, 0.8fr);
  gap: 16px;
  align-items: start;
}
@media (max-width: 1100px) {
  .sh-columns { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 720px) {
  .sh-columns { grid-template-columns: 1fr; }
}
      .sh-list { list-style: none; margin: 8px 0 12px; padding: 0; }
      .sh-row {
        display: flex; align-items: center; gap: 12px;
        padding: 10px 8px; margin: 0 -8px;
        border-radius: 10px; text-decoration: none; color: inherit;
        transition: background 150ms ease;
      }
      .sh-row:hover { background: #f6f6f6; }
      .sh-row + .sh-row { border-top: 1px solid #f1f1f1; }
      .sh-thumb {
        width: 40px; height: 40px; flex-shrink: 0;
        border-radius: 8px; object-fit: cover;
        background: #ececec; border: 1px solid #e3e3e3;
      }
      .sh-row-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sh-arrow { color: #8a8a8a; }
      .sh-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
/* ---------- Quick actions ---------- */
.sh-action {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  margin: 0 -8px;
  border-radius: 10px;
  text-decoration: none;
  color: inherit;
  transition: background 150ms ease;
}
.sh-action:hover { background: #f6f6f6; }
.sh-action-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #f3f3f3;
  font-size: 17px;
}
.sh-action-title { font-weight: 500; }
.sh-action-desc { font-size: 12px; color: #8a8a8a; }
      /* ---------- Setup steps ---------- */
      .sh-progress { flex: 1; height: 6px; background: #e3e3e3; border-radius: 999px; overflow: hidden; }
      .sh-progress > div { height: 100%; background: #1c1c1a; border-radius: 999px; transition: width 300ms ease; }
      .sh-step { display: flex; gap: 12px; padding: 12px 0; }
      .sh-step-dot {
        flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 12px; font-weight: 600; color: #616161;
        border: 1.5px dashed #8a8a8a;
      }
      .sh-step-dot.is-done { background: #1c1c1a; color: #fff; border: none; }
      .sh-step-title { font-weight: 600; }
      .sh-step-title.is-done { text-decoration: line-through; color: #616161; }

      @media (prefers-reduced-motion: reduce) {
        .sh-ring, .sh-row, .sh-progress > div { transition: none; }
      }
    `}</style>
  );
}

// ==================== PAGE ====================
export default function Index() {
  const {
    shopId,
    steps,
    themeEditorUrl,
    stats,
    missingProducts,
    missingCount,
    recentCharts,
  } = useLoaderData<typeof loader>();
  const submit = useSubmit();

  const doneCount = [steps.hasChart, steps.hasAssigned, steps.themeDone].filter(
    Boolean,
  ).length;
  const allDone = doneCount === 3;

  const openThemeEditor = () => window.open(themeEditorUrl, "_blank");
  const markThemeDone = () => submit({ shopId }, { method: "post" });

  return (
    <s-page heading="Welcome to SizeNest" inlineSize="large">
      <s-button
        slot="primary-action"
        variant="primary"
        href="/app/size-charts/new"
      >
        Create size chart
      </s-button>

      <HomeStyles />

      <div className="sh-wrap">
        {/* ==================== Setup guide (শেষ না হলে) ==================== */}
        {!allDone && (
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
                className="sh-progress"
                role="progressbar"
                aria-valuenow={doneCount}
                aria-valuemin={0}
                aria-valuemax={3}
                aria-label="Setup progress"
              >
                <div style={{ width: `${(doneCount / 3) * 100}%` }} />
              </div>
              <span className="sh-muted" style={{ whiteSpace: "nowrap" }}>
                {doneCount} of 3 done
              </span>
            </div>

            <SetupStep
              number={1}
              done={steps.hasChart}
              title="Create your first size chart"
              description="Start from a template or paste from a spreadsheet."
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

        {/* ==================== Stat cards ==================== */}
        <div className="sh-stats">
          <div className="sh-card">
            <div className="sh-card-label">Size charts</div>
            <div className="sh-big">{stats.chartCount}</div>
            <div className="sh-muted" style={{ marginTop: 6 }}>
              {stats.chartCount === 1 ? "chart created" : "charts created"}
            </div>
          </div>

          <div className="sh-card">
            <div className="sh-card-label">Product coverage</div>
            <div className="sh-coverage">
              <CoverageRing percent={stats.coverage} />
              <div>
                <div style={{ fontWeight: 600 }}>
                  {stats.covered} of {stats.checkedProducts} products
                </div>
                <div className="sh-muted">
                  have a size chart
                  {stats.isSample && " (latest 100)"}
                </div>
              </div>
            </div>
          </div>
          <div className="sh-card">
            <div className="sh-card-label">Unused charts</div>
            <div className="sh-big">{stats.unusedCount}</div>
            <div className="sh-muted" style={{ marginTop: 6 }}>
              {stats.unusedCount === 0
                ? "Every chart is in use"
                : "not assigned to any product"}
            </div>
          </div>
          <div className="sh-card">
            <div className="sh-card-label">Storefront</div>
            {steps.themeDone ? (
              <span className="sh-badge sh-badge--ok">
                ● Size guide is on your theme
              </span>
            ) : (
              <span className="sh-badge sh-badge--todo">
                ● Not added to theme yet
              </span>
            )}
            <div style={{ marginTop: 12 }}>
              <s-button onClick={openThemeEditor}>Open theme editor ↗</s-button>
            </div>
          </div>
        </div>

        {/* ==================== Two lists ==================== */}
        <div className="sh-columns">
          <s-section heading="Products without a size chart">
            {missingCount === 0 ? (
              <s-paragraph>
                Every product has a size chart. Nice work! 🎉
              </s-paragraph>
            ) : (
              <>
                <ul className="sh-list">
                  {missingProducts.map((p) => (
                    <li key={p.id}>
                      <a
                        className="sh-row"
                        href={`shopify://admin/products/${p.numericId}`}
                        target="_top"
                      >
                        {p.imageUrl ? (
                          <img className="sh-thumb" src={p.imageUrl} alt="" />
                        ) : (
                          <span className="sh-thumb" aria-hidden="true" />
                        )}
                        <span className="sh-row-title">{p.title}</span>
                        <span className="sh-arrow" aria-hidden="true">
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                {missingCount > missingProducts.length && (
                  <div className="sh-muted" style={{ marginBottom: 12 }}>
                    and {missingCount - missingProducts.length} more
                  </div>
                )}
                <s-button href="/app/size-charts">Assign size charts</s-button>
              </>
            )}
          </s-section>

          <s-section heading="Recently updated charts">
            {recentCharts.length === 0 ? (
              <s-paragraph>No size charts yet.</s-paragraph>
            ) : (
              <>
                <ul className="sh-list">
                  {recentCharts.map((c) => (
                    <li key={c.id}>
                      <a
                        className="sh-row"
                        href={`/app/size-charts/${c.numericId}`}
                      >
                        <span
                          className="sh-dot"
                          style={{
                            background: c.inUse ? "#29845a" : "#c9c9c9",
                          }}
                          aria-hidden="true"
                        />
                        <span className="sh-row-title">{c.title}</span>
                        <span className="sh-muted">{timeAgo(c.updatedAt)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <s-button href="/app/size-charts">View all</s-button>
              </>
            )}
          </s-section>
          <s-section heading="Quick actions">
            <div style={{ marginTop: 4 }}>
              <a
                className="sh-action"
                href="/app/size-charts/new?template=mens-tops"
              >
                <span className="sh-action-icon" aria-hidden="true">
                  📋
                </span>
                <span>
                  <div className="sh-action-title">Start from a template</div>
                  <div className="sh-action-desc">
                    Men&apos;s, women&apos;s, shoes, kids and more
                  </div>
                </span>
              </a>

              <a className="sh-action" href="/app/size-charts/new">
                <span className="sh-action-icon" aria-hidden="true">
                  📊
                </span>
                <span>
                  <div className="sh-action-title">
                    Paste from a spreadsheet
                  </div>
                  <div className="sh-action-desc">
                    Copy from Excel or Google Sheets
                  </div>
                </span>
              </a>

              <a
                className="sh-action"
                href={themeEditorUrl}
                target="_blank"
                rel="noreferrer"
              >
                <span className="sh-action-icon" aria-hidden="true">
                  🎨
                </span>
                <span>
                  <div className="sh-action-title">
                    Customize the size guide
                  </div>
                  <div className="sh-action-desc">
                    Button text and color in your theme
                  </div>
                </span>
              </a>

              <a className="sh-action" href={`mailto:${SUPPORT_EMAIL}`}>
                <span className="sh-action-icon" aria-hidden="true">
                  💬
                </span>
                <span>
                  <div className="sh-action-title">Get help</div>
                  <div className="sh-action-desc">
                    We usually reply within a day
                  </div>
                </span>
              </a>
            </div>
          </s-section>
        </div>
      </div>
    </s-page>
  );
}
