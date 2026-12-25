import { SaveBar, useAppBridge } from "@shopify/app-bridge-react";
import { useMemo, useState } from "react";
import { useNavigation, useSubmit } from "react-router";

export type SizeChartValues = {
  title: string;
  unit: string;
  note: string;
  headers: string[];
  rows: string[][];
};

export const EMPTY_SIZE_CHART: SizeChartValues = {
  title: "",
  unit: "cm",
  note: "",
  headers: ["Size", "Chest", "Length"],
  rows: [
    ["S", "", ""],
    ["M", "", ""],
    ["L", "", ""],
  ],
};

const SAVE_BAR_ID = "size-chart-save-bar";

type Props = {
  heading: string;
  initial: SizeChartValues;
  error?: string;
  canDelete?: boolean;
  children?: React.ReactNode;
};

export function SizeChartForm({
  heading,
  initial,
  error,
  canDelete = false,
  children,
}: Props) {
  const [title, setTitle] = useState(initial.title);
  const [unit, setUnit] = useState(initial.unit);
  const [note, setNote] = useState(initial.note);
  const [headers, setHeaders] = useState<string[]>(initial.headers);
  const [rows, setRows] = useState<string[][]>(initial.rows);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const submit = useSubmit();
  const shopify = useAppBridge();
  const navigation = useNavigation();
  const busyIntent =
    navigation.state === "submitting"
      ? navigation.formData?.get("intent")
      : null;

  const isSaving = navigation.formData?.get("intent") === "save";

  const isDirty = useMemo(
    () =>
      JSON.stringify({ title, unit, note, headers, rows }) !==
      JSON.stringify(initial),
    [headers, initial, note, rows, title, unit],
  );

  const handleDiscard = () => {
    setTitle(initial.title);
    setUnit(initial.unit);
    setNote(initial.note);
    setHeaders(initial.headers);
    setRows(initial.rows);
  };

  const updateCell = (rowIndex: number, colIndex: number, value: string) => {
    setRows(
      rows.map((row, r) =>
        r === rowIndex
          ? row.map((cell, c) => (c === colIndex ? value : cell))
          : row,
      ),
    );
  };

  const updateHeader = (colIndex: number, value: string) => {
    setHeaders(headers.map((h, c) => (c === colIndex ? value : h)));
  };

  const addRow = () => {
    setRows([...rows, headers.map(() => "")]);
  };

  const removeRow = (rowIndex: number) => {
    setRows(rows.filter((_, r) => r !== rowIndex));
  };

  const addColumn = () => {
    setHeaders([...headers, "New"]);
    setRows(rows.map((row) => [...row, ""]));
  };

  const removeColumn = (colIndex: number) => {
    setHeaders(headers.filter((_, c) => c !== colIndex));
    setRows(rows.map((row) => row.filter((_, c) => c !== colIndex)));
  };

  const handleSave = async () => {
    await shopify.saveBar.hide(SAVE_BAR_ID);
    submit(
      {
        intent: "save",
        title,
        unit,
        note,
        chartData: JSON.stringify({ headers, rows }),
      },
      { method: "post" },
    );
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await shopify.saveBar.hide(SAVE_BAR_ID);
    submit({ intent: "delete" }, { method: "post" });
  };

  return (
    <s-page heading={heading}>
      <s-link slot="breadcrumb-actions" href="/app/size-charts">
        Size Charts
      </s-link>

      <SaveBar id={SAVE_BAR_ID} open={isDirty && !isSaving} discardConfirmation>
        <button variant="primary" onClick={handleSave}></button>
        <button onClick={handleDiscard}></button>
      </SaveBar>
      {isSaving && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255, 255, 255, 0.7)",
            backdropFilter: "blur(2px)",
          }}
        >
          <s-stack direction="block" alignItems="center" gap="base">
            <s-spinner accessibilityLabel="Saving size chart" size="large" />
            <s-text>Saving your size chart…</s-text>
          </s-stack>
        </div>
      )}
      {canDelete && (
        <s-button
          slot="secondary-actions"
          tone="critical"
          onClick={handleDelete}
          loading={busyIntent === "delete"}
        >
          {confirmDelete ? "Click again to delete" : "Delete"}
        </s-button>
      )}

      {error && <s-banner tone="critical">{error}</s-banner>}

      <s-section heading="Details">
        <s-text-field
          label="Title"
          placeholder="e.g. Men's T-Shirt"
          value={title}
          onInput={(e) => setTitle(e.currentTarget.value)}
        />
        <s-select
          label="Unit"
          value={unit}
          onChange={(e) => setUnit(e.currentTarget.value)}
        >
          <s-option value="cm">cm</s-option>
          <s-option value="inch">inch</s-option>
        </s-select>
        <s-text-area
          label="Note"
          placeholder="e.g. Model is 180cm, wearing M"
          value={note}
          onInput={(e) => setNote(e.currentTarget.value)}
        />
      </s-section>

      <s-section heading="Size table">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {headers.map((header, c) => (
                <th key={c} style={{ padding: 4 }}>
                  <s-stack
                    direction="inline"
                    gap="small-200"
                    alignItems="center"
                  >
                    <s-text-field
                      label={`Column ${c + 1} name`}
                      labelAccessibilityVisibility="exclusive"
                      value={header}
                      onInput={(e) => updateHeader(c, e.currentTarget.value)}
                    />
                    {c > 0 && (
                      <s-button
                        variant="tertiary"
                        icon="delete"
                        accessibilityLabel={`Remove ${header} column`}
                        onClick={() => removeColumn(c)}
                      />
                    )}
                  </s-stack>
                </th>
              ))}
              <th />
            </tr>
          </thead>

          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} style={{ padding: 4 }}>
                    <s-text-field
                      label={`Row ${r + 1}, ${headers[c]}`}
                      labelAccessibilityVisibility="exclusive"
                      value={cell}
                      onInput={(e) => updateCell(r, c, e.currentTarget.value)}
                    />
                  </td>
                ))}
                <td style={{ padding: 4 }}>
                  <s-button
                    variant="tertiary"
                    icon="delete"
                    accessibilityLabel={`Remove row ${r + 1}`}
                    onClick={() => removeRow(r)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <s-stack direction="inline" gap="base">
          <s-button onClick={addRow}>Add size</s-button>
          <s-button onClick={addColumn}>Add measurement</s-button>
        </s-stack>
      </s-section>
      {children}
    </s-page>
  );
}
