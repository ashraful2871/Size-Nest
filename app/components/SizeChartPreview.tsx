import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  title: string;
  unit: string;
  note: string;
  headers: string[];
  rows: string[][];
};

type Device = "desktop" | "mobile";

function convertText(text: string, from: string, to: string) {
  if (from === to) return text;
  return text.replace(/\d+(\.\d+)?/g, (match) => {
    const value = parseFloat(match);
    const converted = from === "cm" ? value / 2.54 : value * 2.54;
    return String(Math.round(converted * 10) / 10);
  });
}

function MockProductPage() {
  return (
    <div className="sn-mock" aria-hidden="true">
      <div className="sn-mock-img" />
      <div className="sn-mock-lines">
        <i style={{ width: "85%", height: 14 }} />
        <i style={{ width: "40%" }} />
        <div className="sn-mock-sizes">
          <i />
          <i />
          <i />
          <i />
        </div>
        <i style={{ width: "100%", height: 28, marginTop: 6 }} />
      </div>
    </div>
  );
}

export function SizeChartPreview({ title, unit, note, headers, rows }: Props) {
  const [device, setDevice] = useState<Device>("desktop");
  const [displayUnit, setDisplayUnit] = useState(unit);
  const [showFade, setShowFade] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const dense = rows.length > 8;

  const updateFade = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowFade(remaining > 4);
  }, []);

  useEffect(() => {
    updateFade();
  }, [updateFade, device, rows, headers, note, displayUnit]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateFade);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateFade, device]);

  const card = (
    <div
      className={[
        "sn-card",
        device === "mobile" ? "sn-card--mobile" : "",
        dense ? "sn-card--dense" : "",
      ].join(" ")}
    >
      <div className="sn-card-title">{title || "Untitled size chart"}</div>

      <div className="sn-card-toolbar">
        <span>
          All measurements in {displayUnit}
          {rows.length > 0 &&
            ` · ${rows.length} size${rows.length === 1 ? "" : "s"}`}
        </span>
        <div className="sn-pill" role="group" aria-label="Measurement unit">
          {["cm", "inch"].map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={displayUnit === u}
              className={displayUnit === u ? "is-active" : ""}
              onClick={() => setDisplayUnit(u)}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="sn-card-body">
        <div className="sn-card-scroll" ref={scrollRef} onScroll={updateFade}>
          <table className="sn-card-table">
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
                          : convertText(cell, unit, displayUnit)
                        : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          className={`sn-fade ${showFade ? "is-visible" : ""}`}
          aria-hidden="true"
        />
      </div>

      {note && <p className="sn-card-note">{note}</p>}
    </div>
  );

  return (
    <div>
      <div
        className="sn-device-toggle"
        role="group"
        aria-label="Preview device"
      >
        <button
          type="button"
          aria-pressed={device === "desktop"}
          onClick={() => setDevice("desktop")}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2.5"
              y="3.5"
              width="15"
              height="10"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M7 16.5h6M10 13.5v3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          Desktop
        </button>
        <button
          type="button"
          aria-pressed={device === "mobile"}
          onClick={() => setDevice("mobile")}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="6"
              y="2.5"
              width="8"
              height="15"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M9 15h2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          Mobile
        </button>
      </div>

      <div className="sn-stage">
        {device === "desktop" ? (
          <div className="sn-frame-desktop" key="desktop">
            <div className="sn-frame-bar" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="sn-screen">
              <MockProductPage />
              <div className="sn-overlay">{card}</div>
            </div>
          </div>
        ) : (
          <div className="sn-frame-phone" key="mobile">
            <div className="sn-screen sn-phone-screen">
              <div className="sn-notch" aria-hidden="true" />
              <MockProductPage />
              <div className="sn-overlay">{card}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
