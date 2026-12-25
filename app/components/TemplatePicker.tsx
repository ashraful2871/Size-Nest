import { Link } from "react-router";
import { SIZE_CHART_TEMPLATES } from "../size-chart-templates";

type CardProps = {
  to: string;
  title: string;
  description: string;
  meta?: string;
  selected: boolean;
};

function TemplateCard({ to, title, description, meta, selected }: CardProps) {
  return (
    <Link
      to={to}
      replace
      aria-current={selected ? "true" : undefined}
      style={{
        display: "block",
        padding: 12,
        borderRadius: 12,
        border: selected ? "2px solid #303030" : "1px solid #e3e3e3",
        background: "#fff",
        color: "inherit",
        textDecoration: "none",
      }}
    >
      <div style={{ fontWeight: 600 }}>{title}</div>
      <div style={{ fontSize: 13, color: "#616161", marginTop: 4 }}>
        {description}
      </div>
      {meta && (
        <div style={{ fontSize: 12, color: "#8a8a8a", marginTop: 8 }}>
          {meta}
        </div>
      )}
    </Link>
  );
}

export function TemplatePicker({ selectedId }: { selectedId: string | null }) {
  return (
    <s-section heading="Start from a template">
      <s-paragraph>
        Pick a template, then adjust the measurements to match your brand.
      </s-paragraph>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
          gap: 12,
          marginTop: 12,
        }}
      >
        <TemplateCard
          to="/app/size-charts/new"
          title="Blank"
          description="Start from scratch"
          selected={selectedId === null}
        />
        {SIZE_CHART_TEMPLATES.map((t) => (
          <TemplateCard
            key={t.id}
            to={`/app/size-charts/new?template=${t.id}`}
            title={t.name}
            description={t.description}
            meta={`${t.values.rows.length} sizes · ${t.values.unit}`}
            selected={selectedId === t.id}
          />
        ))}
      </div>
    </s-section>
  );
}
