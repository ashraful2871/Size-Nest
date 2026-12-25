import { useMemo, useState } from "react";
import { parseSpreadsheet } from "../utils";

type Props = {
  onApply: (headers: string[], rows: string[][]) => void;
};

const MAX_ROWS = 50;
const MAX_COLUMNS = 12;

export function PasteFromSpreadsheet({ onApply }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [firstRowIsHeader, setFirstRowIsHeader] = useState(true);

  // লেখা বদলালেই নতুন করে parse
  const grid = useMemo(() => parseSpreadsheet(text), [text]);
  const width = grid[0]?.length ?? 0;
  const sizeCount = firstRowIsHeader ? grid.length - 1 : grid.length;

  let problem: string | null = null;
  if (text.trim() && sizeCount < 1) problem = "Paste at least one size row.";
  else if (width > MAX_COLUMNS)
    problem = `Up to ${MAX_COLUMNS} columns are supported.`;
  else if (sizeCount > MAX_ROWS)
    problem = `Up to ${MAX_ROWS} sizes are supported.`;

  const canApply = text.trim() !== "" && !problem;

  const close = () => {
    setOpen(false);
    setText("");
  };

  const handleApply = () => {
    const headers = firstRowIsHeader
      ? grid[0]
      : grid[0].map((_, c) => (c === 0 ? "Size" : `Column ${c + 1}`));
    const rows = firstRowIsHeader ? grid.slice(1) : grid;
    onApply(headers, rows);
    close();
  };

  if (!open) {
    return (
      <s-button icon="clipboard" onClick={() => setOpen(true)}>
        Paste from spreadsheet
      </s-button>
    );
  }

  return (
    <div
      style={{
        marginTop: 12,
        padding: 16,
        border: "1px solid #e3e3e3",
        borderRadius: 12,
        background: "#fafafa",
      }}
    >
      <s-stack direction="block" gap="base">
        <s-text-area
          label="Paste from Excel or Google Sheets"
          placeholder={"Size\tChest\tLength\nS\t96\t70\nM\t101\t72"}
          rows={6}
          value={text}
          onInput={(e) => setText(e.currentTarget.value)}
        />

        <s-checkbox
          label="First row is column names"
          checked={firstRowIsHeader}
          onChange={(e) => setFirstRowIsHeader(e.currentTarget.checked)}
        />

        {problem ? (
          <s-banner tone="warning">{problem}</s-banner>
        ) : (
          text.trim() && (
            <s-paragraph>
              Found {sizeCount} size{sizeCount === 1 ? "" : "s"} and {width}{" "}
              column{width === 1 ? "" : "s"}. This replaces the current table.
            </s-paragraph>
          )
        )}

        <s-stack direction="inline" gap="base">
          <s-button onClick={close}>Cancel</s-button>
          <s-button
            variant="primary"
            onClick={handleApply}
            disabled={!canApply}
          >
            Use this table
          </s-button>
        </s-stack>
      </s-stack>
    </div>
  );
}
