import { useMemo, useState } from "react";
import {
  Link,
  useLoaderData,
  useNavigate,
  useNavigation,
  useSubmit,
  type LoaderFunctionArgs,
} from "react-router";
import { authenticate } from "../shopify.server";
import { safeParse, timeAgo } from "../utils";
import { useToastFromUrl } from "../hooks/useToastFromUrl";
import LoadingSpinner from "../components/LoadingSpinner";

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

type Filter = "all" | "used" | "unused";
type Sort = "updated" | "name" | "products";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  try {
    const response = await admin.graphql(
      `#graphql
      query SizeCharts {
        metaobjects(type: "$app:size_chart", first: 50, sortKey: "updated_at", reverse: true) {
          nodes {
            id
            displayName
            updatedAt
            fields { key value }
            referencedBy(first: 20) {
              nodes { referencer { __typename } }
              pageInfo { hasNextPage }
            }
          }
        }
      }`,
    );

    const json = await response.json();
    const nodes: MetaobjectNode[] = json.data?.metaobjects?.nodes ?? [];

    const sizeCharts = nodes.map((node) => {
      const getField = (key: string) =>
        node.fields.find((f) => f.key === key)?.value ?? null;

      const chartData = safeParse(getField("chart_data"));
      const headers: string[] = chartData?.headers ?? [];
      const rows: string[][] = chartData?.rows ?? [];

      const productCount = node.referencedBy.nodes.filter(
        (n) => n.referencer.__typename === "Product",
      ).length;

      return {
        id: node.id,
        numericId: node.id.split("/").pop(),
        title: node.displayName,
        unit: getField("unit") ?? "cm",
        sizes: rows.map((r) => r[0]).filter(Boolean),
        measurements: headers.slice(1).filter(Boolean),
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

// ==================== Helpers ====================
const AVATAR_COLORS = [
  ["#e8f0fe", "#1a56db"],
  ["#e3f5ea", "#1a6b43"],
  ["#fdf2e9", "#b4570b"],
  ["#f3e8fd", "#7c3aed"],
  ["#fde8ef", "#be185d"],
  ["#e6f6f8", "#0e7490"],
];

// নাম থেকে সবসময় একই রং (তাই প্রতিবার একই chart এর একই রং)
function avatarColor(title: string) {
  let hash = 0;
  for (const ch of title) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

// "Men's T-Shirt" → "MT"
function initials(title: string) {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase() || "?";
}

// ==================== Styles ====================
function ListStyles() {
  return (
    <style>{`
      /* =========================================================
         1. Page wrapper
         ========================================================= */
      .sl-wrap {
        width: 100%;
        max-width: 1440px;
        margin-inline: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      /* =========================================================
         2. Toolbar: tabs | search (মাঝে, বড়) | sort
         ========================================================= */
      .sl-toolbar {
        display: grid;
        grid-template-columns: auto minmax(220px, 1fr) 200px;
        align-items: center;
        gap: 12px;
        margin-bottom: 14px;
      }
      .sl-search,
      .sl-sort {
        width: 100%;
        min-width: 0;
      }

      /* Tabs */
      .sl-tabs {
        display: inline-flex;
        gap: 2px;
        padding: 3px;
        background: #f1f1f1;
        border-radius: 10px;
      }
      .sl-tabs button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: none;
        background: transparent;
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 13px;
        color: #616161;
        cursor: pointer;
        white-space: nowrap;
        transition: background 150ms ease, color 150ms ease, box-shadow 150ms ease;
      }
      .sl-tabs button[aria-selected="true"] {
        background: #fff;
        color: #1c1c1a;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
      }
      .sl-tabs button:focus-visible { outline: 2px solid #005bd3; }
      .sl-count {
        min-width: 20px;
        padding: 0 6px;
        border-radius: 999px;
        background: #e3e3e3;
        font-size: 11px;
        line-height: 18px;
        text-align: center;
      }
      .sl-tabs button[aria-selected="true"] .sl-count {
        background: #1c1c1a;
        color: #fff;
      }

      /* =========================================================
         3. Table
         ========================================================= */
      .sl-table-wrap {
        border: 1px solid #e3e3e3;
        border-radius: 12px;
        overflow-x: auto;
      }
      .sl-table {
        width: 100%;
        min-width: 640px;
        border-collapse: collapse;
      }
      .sl-table th {
        padding: 10px 14px;
        background: #f7f7f7;
        border-bottom: 1px solid #e3e3e3;
        font-size: 12px;
        font-weight: 600;
        color: #616161;
        text-align: left;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .sl-table td {
        padding: 14px;
        border-bottom: 1px solid #f1f1f1;
        vertical-align: middle;
      }
      .sl-table tbody tr:last-child td { border-bottom: none; }
      .sl-table tbody tr {
        cursor: pointer;
        transition: background 150ms ease;
      }
      .sl-table tbody tr:hover { background: #fafafa; }

      /* Title + avatar */
      .sl-title-cell {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .sl-avatar {
        width: 38px;
        height: 38px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 650;
      }
      .sl-title {
        font-weight: 600;
        color: #1c1c1a;
        text-decoration: none;
      }
      .sl-title:hover { text-decoration: underline; }
      .sl-title:focus-visible {
        outline: 2px solid #005bd3;
        border-radius: 4px;
      }
      .sl-sub {
        margin-top: 2px;
        font-size: 12px;
        color: #8a8a8a;
      }

      /* Size chips */
      .sl-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .sl-chip {
        padding: 2px 8px;
        border: 1px solid #e3e3e3;
        border-radius: 6px;
        background: #fff;
        font-size: 12px;
        white-space: nowrap;
      }
      .sl-chip--more {
        background: #f3f3f3;
        color: #616161;
      }

      /* Status badge */
      .sl-status {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;
      }
      .sl-status--on { background: #e3f5ea; color: #1a6b43; }
      .sl-status--off { background: #f1f1f1; color: #616161; }

      /* Updated + actions */
      .sl-muted {
        color: #616161;
        font-size: 13px;
        white-space: nowrap;
      }
      .sl-actions {
        text-align: right;
        white-space: nowrap;
      }
      .sl-chevron {
        margin-left: 4px;
        color: #b5b5b5;
        font-size: 18px;
        vertical-align: middle;
      }

      /* =========================================================
         4. Empty search result + footer
         ========================================================= */
      .sl-empty {
        padding: 40px 16px;
        text-align: center;
        color: #616161;
      }
      .sl-footer {
        margin-top: 12px;
        font-size: 12px;
        color: #8a8a8a;
      }

      /* =========================================================
         5. Responsive
         ========================================================= */
      /* Tablet: tabs উপরে, নিচে search + sort */
      @media (max-width: 900px) {
        .sl-toolbar { grid-template-columns: minmax(0, 1fr) 180px; }
        .sl-tabs { grid-column: 1 / -1; justify-self: start; }
      }

      /* ছোট screen: Sizes column লুকাও */
      @media (max-width: 800px) {
        .sl-col-sizes { display: none; }
      }

      /* Phone: toolbar এর সব উপর-নিচে */
      @media (max-width: 560px) {
        .sl-toolbar { grid-template-columns: 1fr; }
      }

      /* =========================================================
         6. Accessibility: কম animation চাইলে
         ========================================================= */
      @media (prefers-reduced-motion: reduce) {
        .sl-tabs button,
        .sl-table tbody tr { transition: none; }
      }
    `}</style>
  );
}
// ==================== PAGE ====================
export default function SizeCharts() {
  const { sizeCharts, loadError } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const submit = useSubmit();
  useToastFromUrl();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("updated");

  const pendingIntent = navigation.formData?.get("intent");

  const counts = {
    all: sizeCharts.length,
    used: sizeCharts.filter((c) => c.productCount > 0).length,
    unused: sizeCharts.filter((c) => c.productCount === 0).length,
  };

  const visibleCharts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = sizeCharts.filter((c) => {
      if (filter === "used" && c.productCount === 0) return false;
      if (filter === "unused" && c.productCount > 0) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.sizes.some((s) => s.toLowerCase() === q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.title.localeCompare(b.title);
      if (sort === "products") return b.productCount - a.productCount;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [query, filter, sort, sizeCharts]);

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  const duplicateChart = (numericId: string | undefined) => {
    submit(
      { intent: "duplicate" },
      { method: "post", action: `/app/size-charts/${numericId}` },
    );
  };

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "used", label: "In use" },
    { id: "unused", label: "Not in use" },
  ];

  return (
    <s-page heading="Size Charts" inlineSize="large">
      {sizeCharts.length > 0 && (
        <s-button
          slot="primary-action"
          variant="primary"
          href="/app/size-charts/new"
        >
          Create size chart
        </s-button>
      )}

      <ListStyles />
      {pendingIntent === "duplicate" && (
        <LoadingSpinner pendingIntent={pendingIntent} />
      )}

      <div className="sl-wrap">
        {loadError && <s-banner tone="critical">{loadError}</s-banner>}

        {sizeCharts.length === 0 && !loadError ? (
          /* ---------- Empty state ---------- */
          <s-section>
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
                  Help shoppers pick the right size and reduce returns. Start
                  from a template, assign it to products, and it shows on your
                  product pages.
                </s-paragraph>
              </div>
              <s-button variant="primary" href="/app/size-charts/new">
                Create size chart
              </s-button>
            </div>
          </s-section>
        ) : (
          <s-section>
            {/* ---------- Toolbar ---------- */}
            <div className="sl-toolbar">
              {/* বাম: Tabs */}
              <div
                className="sl-tabs"
                role="tablist"
                aria-label="Filter size charts"
              >
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === t.id}
                    onClick={() => setFilter(t.id)}
                  >
                    {t.label}
                    <span className="sl-count">{counts[t.id]}</span>
                  </button>
                ))}
              </div>

              {/* মাঝে: Search */}
              <div className="sl-search">
                <s-text-field
                  label="Search size charts"
                  labelAccessibilityVisibility="exclusive"
                  placeholder="Search by name or size"
                  icon="search"
                  value={query}
                  onInput={(e) => setQuery(e.currentTarget.value)}
                />
              </div>

              {/* ডান: Sort */}
              <div className="sl-sort">
                <s-select
                  label="Sort by"
                  labelAccessibilityVisibility="exclusive"
                  value={sort}
                  onChange={(e) => setSort(e.currentTarget.value as Sort)}
                >
                  <s-option value="updated">Recently updated</s-option>
                  <s-option value="name">Name (A–Z)</s-option>
                  <s-option value="products">Most products</s-option>
                </s-select>
              </div>
            </div>

            {/* ---------- Table ---------- */}
            {visibleCharts.length === 0 ? (
              <div className="sl-empty">
                <div style={{ marginBottom: 12 }}>
                  No size charts match your search or filter.
                </div>
                <s-button onClick={clearFilters}>Clear filters</s-button>
              </div>
            ) : (
              <div className="sl-table-wrap">
                <table className="sl-table">
                  <thead>
                    <tr>
                      <th>Size chart</th>
                      <th className="sl-col-sizes">Sizes</th>
                      <th>Status</th>
                      <th>Updated</th>
                      <th>
                        <span
                          style={{
                            position: "absolute",
                            width: 1,
                            height: 1,
                            overflow: "hidden",
                            clip: "rect(0 0 0 0)",
                          }}
                        >
                          Actions
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleCharts.map((c) => {
                      const [bg, fg] = avatarColor(c.title);
                      const extra = c.sizes.length - 5;
                      return (
                        <tr
                          key={c.id}
                          onClick={() =>
                            navigate(`/app/size-charts/${c.numericId}`)
                          }
                        >
                          <td>
                            <div className="sl-title-cell">
                              <span
                                className="sl-avatar"
                                style={{ background: bg, color: fg }}
                                aria-hidden="true"
                              >
                                {initials(c.title)}
                              </span>
                              <div>
                                <Link
                                  to={`/app/size-charts/${c.numericId}`}
                                  className="sl-title"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {c.title}
                                </Link>
                                <div className="sl-sub">
                                  {c.measurements.length > 0
                                    ? c.measurements.join(" · ")
                                    : "No measurements yet"}{" "}
                                  · {c.unit}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="sl-col-sizes">
                            <div className="sl-chips">
                              {c.sizes.slice(0, 5).map((s, i) => (
                                <span key={i} className="sl-chip">
                                  {s}
                                </span>
                              ))}
                              {extra > 0 && (
                                <span className="sl-chip sl-chip--more">
                                  +{extra}
                                </span>
                              )}
                            </div>
                          </td>

                          <td>
                            {c.productCount > 0 ? (
                              <span className="sl-status sl-status--on">
                                ● {c.productCount}
                                {c.hasMoreProducts ? "+" : ""} product
                                {c.productCount === 1 && !c.hasMoreProducts
                                  ? ""
                                  : "s"}
                              </span>
                            ) : (
                              <span className="sl-status sl-status--off">
                                ○ Not in use
                              </span>
                            )}
                          </td>

                          <td className="sl-muted">{timeAgo(c.updatedAt)}</td>

                          <td className="sl-actions">
                            <s-button
                              variant="tertiary"
                              icon="duplicate"
                              accessibilityLabel={`Duplicate ${c.title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                duplicateChart(c.numericId);
                              }}
                            />
                            <span className="sl-chevron" aria-hidden="true">
                              ›
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="sl-footer">
              Showing {visibleCharts.length} of {sizeCharts.length} size chart
              {sizeCharts.length === 1 ? "" : "s"}
            </div>
          </s-section>
        )}
      </div>
    </s-page>
  );
}
