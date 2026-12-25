import { useState } from "react";

type Props = {
  title: string;
  unit: string;
  note: string;
  headers: string[];
  rows: string[][];
};

function convertText(text: string, from: string, to: string) {
  if (from === to) return text;
  return text.replace(/\d+(\.\d+)?/g, (match) => {
    const value = parseFloat(match);
    const converted = from === "cm" ? value / 2.54 : value * 2.54;
    return String(Math.round(converted * 10) / 10);
  });
}

export function SizeChartPreview({ title, unit, note, headers, rows }: Props) {
  const [displayUnit, setDisplayUnit] = useState(unit);
  const shown = unit === displayUnit ? unit : displayUnit;

  return (
    <div className="sn-preview">
      <div className="sn-preview-title">{title || "Untitled size chart"}</div>

      <div className="sn-preview-toolbar">
        <span>All measurements in {shown}</span>
        <div className="sn-pill" role="group" aria-label="Measurement unit">
          {["cm", "inch"].map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={shown === u}
              className={shown === u ? "is-active" : ""}
              onClick={() => setDisplayUnit(u)}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="sn-preview-scroll">
        <table className="sn-preview-table">
          <thead>
            <tr>
              {headers.map((h, c) => (
                <th key={c}>{h || "—"}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>
                    {cell
                      ? c === 0
                        ? cell
                        : convertText(cell, unit, shown)
                      : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {note && <p className="sn-preview-note">{note}</p>}
    </div>
  );
}
