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
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { SortableRow } from "./SortableRow";
import { SizeChartPreview } from "./SizeChartPreview";
import { SizeChartEditorStyles } from "./SizeChartEditorStyles";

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
  const [products, setProducts] = useState<SizeChartProduct[]>(start.products);
  const [showErrors, setShowErrors] = useState(false);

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

  const validation = useMemo(() => {
    const plural = (n: number, word: string) =>
      `${n} ${word}${n === 1 ? "" : "s"}`;

    const sizeNames = rows.map((row) => (row[0] ?? "").trim());
    const seen = new Set<string>();
    const duplicates = new Set<string>();
    sizeNames.forEach((name) => {
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) duplicates.add(name);
      seen.add(key);
    });

    const missingSizeNames = sizeNames.filter((n) => !n).length;
    const emptyHeaders = headers.filter((h) => !h.trim()).length;

    const measurementCells = rows.flatMap((row) => row.slice(1));
    const emptyCells = measurementCells.filter((c) => !c.trim()).length;
    const filledCells = measurementCells.length - emptyCells;
    const noNumberCells = measurementCells.filter(
      (c) => c.trim() && !/\d/.test(c),
    ).length;

    const warnings: string[] = [];
    if (duplicates.size > 0) {
      warnings.push(
        `Size ${[...duplicates].join(", ")} appears more than once.`,
      );
    }
    if (missingSizeNames > 0) {
      warnings.push(
        `${plural(missingSizeNames, "row")} ${missingSizeNames === 1 ? "has" : "have"} no size name.`,
      );
    }
    if (emptyHeaders > 0) {
      warnings.push(
        `${plural(emptyHeaders, "column")} ${emptyHeaders === 1 ? "has" : "have"} no name.`,
      );
    }
    if (emptyCells > 0 && filledCells > 0) {
      warnings.push(
        `${plural(emptyCells, "measurement")} ${emptyCells === 1 ? "is" : "are"} empty.`,
      );
    }
    if (noNumberCells > 0) {
      warnings.push(
        `${plural(noNumberCells, "cell")} ${noNumberCells === 1 ? "has" : "have"} no numbers, so the cm/inch switch can't convert ${noNumberCells === 1 ? "it" : "them"}.`,
      );
    }

    return {
      warnings,
      titleMissing: !title.trim(),
      noRows: rows.length === 0,
    };
  }, [title, headers, rows]);

  const handleDiscard = () => {
    setTitle(initial.title);
    setUnit(initial.unit);
    setNote(initial.note);
    setHeaders(initial.headers);
    setRows(initial.rows);
    setProducts(initial.products);
    setShowErrors(false);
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
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const rowIds = rows.map((_, r) => `row-${r}`);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = rowIds.indexOf(String(active.id));
    const to = rowIds.indexOf(String(over.id));
    setRows(arrayMove(rows, from, to));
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
    if (validation.titleMissing || validation.noRows) {
      setShowErrors(true);
      shopify.toast.show(
        validation.noRows ? "Add at least one size" : "Add a title to save",
        { isError: true },
      );
      return;
    }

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
    <s-page heading={heading} inlineSize="large">
      <s-link slot="breadcrumb-actions" href="/app/size-charts">
        Size Charts
      </s-link>

      <SaveBar id={SAVE_BAR_ID} open={isDirty && !isBusy} discardConfirmation>
        <button variant="primary" onClick={handleSave}></button>
        <button onClick={handleDiscard}></button>
      </SaveBar>

      {isBusy && <LoadingSpinner pendingIntent={pendingIntent} />}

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

      <SizeChartEditorStyles />

      <div className="sn-shell">
        {error && <s-banner tone="critical">{error}</s-banner>}
        {intro}

        <div className="sn-layout">
          <div className="sn-main">
            <s-section heading="Details">
              <s-text-field
                label="Title"
                placeholder="e.g. Men's T-Shirt"
                value={title}
                error={
                  showErrors && validation.titleMissing
                    ? "Add a title so you can find this chart later"
                    : undefined
                }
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
              {validation.warnings.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <s-banner tone="warning" heading="Check your size table">
                    <s-unordered-list>
                      {validation.warnings.map((w) => (
                        <s-list-item key={w}>{w}</s-list-item>
                      ))}
                    </s-unordered-list>
                  </s-banner>
                </div>
              )}

              {showErrors && validation.noRows && (
                <div style={{ marginBottom: 12 }}>
                  <s-banner tone="critical">
                    Add at least one size before saving.
                  </s-banner>
                </div>
              )}
              <DndContext
                id="size-table-dnd"
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis]}
                onDragEnd={handleDragEnd}
              >
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th style={{ width: 36 }} />
                        {headers.map((header, c) => (
                          <th key={c}>
                            <s-text-field
                              label={`Column ${c + 1} name`}
                              labelAccessibilityVisibility="exclusive"
                              value={header}
                              onInput={(e) =>
                                updateHeader(c, e.currentTarget.value)
                              }
                            />
                            {c > 0 && (
                              <button
                                type="button"
                                className="sn-col-remove"
                                aria-label={`Remove ${header || `column ${c + 1}`} column`}
                                onClick={() => removeColumn(c)}
                              >
                                ×
                              </button>
                            )}
                          </th>
                        ))}
                        <th style={{ width: 44 }} />
                      </tr>
                    </thead>

                    <SortableContext
                      items={rowIds}
                      strategy={verticalListSortingStrategy}
                    >
                      <tbody>
                        {rows.map((row, r) => (
                          <SortableRow
                            key={rowIds[r]}
                            id={rowIds[r]}
                            label={`Reorder ${row[0] || `row ${r + 1}`}`}
                          >
                            {row.map((cell, c) => (
                              <td key={c}>
                                <s-text-field
                                  label={`Row ${r + 1}, ${headers[c]}`}
                                  labelAccessibilityVisibility="exclusive"
                                  placeholder={c === 0 ? "Size" : "—"}
                                  value={cell}
                                  onInput={(e) =>
                                    updateCell(r, c, e.currentTarget.value)
                                  }
                                />
                              </td>
                            ))}
                            <td>
                              <s-button
                                variant="tertiary"
                                icon="delete"
                                accessibilityLabel={`Remove ${row[0] || `row ${r + 1}`}`}
                                onClick={() => removeRow(r)}
                              />
                            </td>
                          </SortableRow>
                        ))}
                      </tbody>
                    </SortableContext>
                  </table>
                </div>
              </DndContext>

              <div className="sn-toolbar">
                <div className="sn-toolbar-group">
                  <s-button icon="plus" onClick={addRow}>
                    Add size
                  </s-button>
                  <s-button icon="plus" onClick={addColumn}>
                    Add measurement
                  </s-button>
                </div>
                <PasteFromSpreadsheet onApply={applyPastedTable} />
              </div>
              <div className="sn-hint">Tip: drag ⠿ to reorder sizes.</div>
            </s-section>

            <s-section heading="Products">
              <s-paragraph>
                Choose which products show this size chart.
              </s-paragraph>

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
          </div>

          <aside className="sn-aside" aria-label="Live preview">
            <div className="sn-sticky">
              <s-section heading="Preview">
                <SizeChartPreview
                  key={unit}
                  title={title}
                  unit={unit}
                  note={note}
                  headers={headers}
                  rows={rows}
                />
              </s-section>
            </div>
          </aside>
        </div>

        {canDelete && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              paddingBlock: 16,
            }}
          >
            <s-button
              variant="primary"
              tone="critical"
              onClick={openDeleteModal}
            >
              Delete size chart
            </s-button>
          </div>
        )}
      </div>

      {children}
    </s-page>
  );
}
