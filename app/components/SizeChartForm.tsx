import {
  Modal,
  SaveBar,
  TitleBar,
  useAppBridge,
} from "@shopify/app-bridge-react";
import { useMemo, useState } from "react";
import { useNavigation, useSubmit } from "react-router";
import LoadingSpinner from "./LoadingSpinner";
import { PasteFromSpreadsheet } from "./PasteFromSpreadsheet";

export type SizeChartProduct = { id: string; title: string };

export type SizeChartValues = {
  title: string;
  unit: string;
  note: string;
  headers: string[];
  rows: string[][];
  products: SizeChartProduct[];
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
  products: [],
};

const SAVE_BAR_ID = "size-chart-save-bar";
const DELETE_MODAL_ID = "delete-size-chart-modal";

type Props = {
  heading: string;
  initial: SizeChartValues;
  prefill?: SizeChartValues;
  intro?: React.ReactNode;
  error?: string;
  canDelete?: boolean;
  assignedCount?: number;
  children?: React.ReactNode;
};

export function SizeChartForm({
  heading,
  initial,
  prefill,
  intro,
  error,
  canDelete = false,
  assignedCount = 0,
  children,
}: Props) {
  const start = prefill ?? initial;
  const [title, setTitle] = useState(start.title);
  const [unit, setUnit] = useState(start.unit);
  const [note, setNote] = useState(start.note);
  const [headers, setHeaders] = useState<string[]>(start.headers);
  const [rows, setRows] = useState<string[][]>(start.rows);
  const [products, setProducts] = useState<SizeChartProduct[]>(
    initial.products,
  );

  const submit = useSubmit();
  const shopify = useAppBridge();
  const navigation = useNavigation();

  const pendingIntent = navigation.formData?.get("intent");
  const isBusy =
    pendingIntent === "save" ||
    pendingIntent === "delete" ||
    pendingIntent === "duplicate";

  const isDirty = useMemo(
    () =>
      JSON.stringify({ title, unit, note, headers, rows, products }) !==
      JSON.stringify(initial),
    [headers, initial, note, products, rows, title, unit],
  );

  const handleDiscard = () => {
    setTitle(initial.title);
    setUnit(initial.unit);
    setNote(initial.note);
    setHeaders(initial.headers);
    setRows(initial.rows);
    setProducts(initial.products);
  };
  const handleDuplicate = async () => {
    await shopify.saveBar.hide(SAVE_BAR_ID);
    submit({ intent: "duplicate" }, { method: "post" });
  };

  const openProductPicker = async () => {
    const selected = await shopify.resourcePicker({
      type: "product",
      multiple: true,
      selectionIds: products.map((p) => ({ id: p.id })),
    });

    if (!selected) return;
    setProducts(selected.map((p) => ({ id: p.id, title: p.title })));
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
        productIds: JSON.stringify(products.map((p) => p.id)),
        previousProductIds: JSON.stringify(initial.products.map((p) => p.id)),
      },
      { method: "post" },
    );
  };

  const openDeleteModal = () => {
    shopify.modal.show(DELETE_MODAL_ID);
  };
  const handleConfirmDelete = async () => {
    await shopify.modal.hide(DELETE_MODAL_ID);
    await shopify.saveBar.hide(SAVE_BAR_ID);
    submit({ intent: "delete" }, { method: "post" });
  };

  const applyPastedTable = (newHeaders: string[], newRows: string[][]) => {
    setHeaders(newHeaders);
    setRows(newRows);
    shopify.toast.show(
      `Imported ${newRows.length} size${newRows.length === 1 ? "" : "s"}`,
    );
  };

  return (
    <s-page heading={heading}>
      <s-link slot="breadcrumb-actions" href="/app/size-charts">
        Size Charts
      </s-link>

      <SaveBar id={SAVE_BAR_ID} open={isDirty && !isBusy} discardConfirmation>
        <button variant="primary" onClick={handleSave}></button>
        <button onClick={handleDiscard}></button>
      </SaveBar>
      {isBusy && (
        <>
          <LoadingSpinner pendingIntent={pendingIntent} />
        </>
      )}
      {canDelete && (
        <>
          <s-button
            slot="secondary-actions"
            onClick={handleDuplicate}
            disabled={isDirty}
          >
            Duplicate
          </s-button>

          <Modal id={DELETE_MODAL_ID}>
            <div style={{ padding: "16px", lineHeight: 1.5 }}>
              <p style={{ margin: "0 0 8px" }}>
                Are you sure you want to delete{" "}
                <strong>&quot;{initial.title}&quot;</strong>? This can&apos;t be
                undone.
              </p>
              {assignedCount > 0 && (
                <p style={{ margin: 0 }}>
                  It&apos;s used by {assignedCount} product
                  {assignedCount === 1 ? "" : "s"}. They will no longer show a
                  size guide.
                </p>
              )}
            </div>
            <TitleBar title="Delete size chart?">
              <button
                variant="primary"
                tone="critical"
                onClick={handleConfirmDelete}
              >
                Delete
              </button>
              <button onClick={() => shopify.modal.hide(DELETE_MODAL_ID)}>
                Cancel
              </button>
            </TitleBar>
          </Modal>
        </>
      )}

      {error && <s-banner tone="critical">{error}</s-banner>}
      {intro}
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
        <PasteFromSpreadsheet onApply={applyPastedTable} />
      </s-section>
      <s-section heading="Products">
        <s-paragraph>Choose which products show this size chart.</s-paragraph>

        {products.length === 0 ? (
          <s-paragraph>No products selected yet.</s-paragraph>
        ) : (
          <s-unordered-list>
            {products.map((p) => (
              <s-list-item key={p.id}>{p.title}</s-list-item>
            ))}
          </s-unordered-list>
        )}

        <s-button onClick={openProductPicker}>
          {products.length > 0 ? "Edit products" : "Select products"}
        </s-button>
      </s-section>
      {canDelete && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            paddingBlock: 16,
          }}
        >
          <s-button variant="primary" tone="critical" onClick={openDeleteModal}>
            Delete size chart
          </s-button>
        </div>
      )}

      {children}
    </s-page>
  );
}
