import { authenticate } from "app/shopify.server";
import { useState } from "react";
import {
  ActionFunctionArgs,
  useActionData,
  useNavigation,
  useSubmit,
} from "react-router";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, redirect } = await authenticate.admin(request);

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "");
  const unit = String(formData.get("unit") ?? "");
  const note = String(formData.get("note") ?? "");
  const chartData = String(formData.get("chartData") ?? "");
  if (!title.trim()) {
    return { error: "title is required" };
  }

  // const defaultChart = {
  //   headers: ["Size", "Chest", "Length"],
  //   rows: [
  //     ["S", "", ""],
  //     ["M", "", ""],
  //     ["L", "", ""],
  //   ],
  // };
  const fields = [
    { key: "title", value: title },
    { key: "unit", value: unit },
    { key: "chart_data", value: chartData },
  ];

  if (note) {
    fields.push({ key: "note", value: note });
  }

  const response = await admin.graphql(
    `#graphql
    mutation CreateSizeChart($metaobject: MetaobjectCreateInput!){
       metaobjectCreate(metaobject: $metaobject) {
        metaobject { id displayName }
        userErrors { field message }
      }
    }`,
    {
      variables: {
        metaobject: { type: "$app:size_chart", fields },
      },
    },
  );

  const json = await response.json();

  // console.log(JSON.stringify(json, null, 2));
  const userErrors = json.data?.metaobjectCreate?.userErrors ?? [];
  if (userErrors.length > 0) {
    return {
      error: userErrors.map((e: { message: string }) => e.message).join(", "),
    };
  }

  return redirect("/app/size-charts");
};

export default function NewSizeChart() {
  const [title, setTitle] = useState("");
  const [unit, setUnit] = useState("cm");
  const [note, setNote] = useState("");

  const [headers, setHeaders] = useState<string[]>(["Size", "Chest", "Length"]);
  const [rows, setRow] = useState<string[][]>([
    ["S", "", ""],
    ["M", "", ""],
    ["L", "", ""],
  ]);

  const updateCell = (rowIndex: number, collIndex: number, value: string) => {
    setRow(
      rows.map((row, r) =>
        r === rowIndex
          ? row.map((cell, c) => (c === collIndex ? value : cell))
          : row,
      ),
    );
  };

  const updateHeader = (collIndex: number, value: string) => {
    setHeaders(headers.map((h, c) => (c === collIndex ? value : h)));
  };

  const addRow = () => {
    setRow([...rows, headers.map(() => "")]);
  };
  const removeRow = (rowIndex: number) => {
    setRow([...rows.filter((_, r) => r !== rowIndex)]);
  };

  const addColumn = () => {
    setHeaders([...headers, "New"]);
    setRow(rows.map((row) => [...row, ""]));
  };

  const removeColumn = (colIndex: number) => {
    setHeaders(headers.filter((_, h) => h !== colIndex));
    setRow(rows.map((row) => row.filter((_, c) => c !== colIndex)));
  };

  const submit = useSubmit();
  const actionsData = useActionData<typeof action>();
  const navigation = useNavigation();

  const isSaving = navigation.state === "submitting";

  const handleSave = () => {
    submit(
      { title, unit, note, chartData: JSON.stringify({ headers, rows }) },
      { method: "post" },
    );
  };

  return (
    <s-page heading="New size chart">
      <s-link slot="breadcrumb-actions">Size Charts</s-link>
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={handleSave}
        loading={isSaving}
      >
        Save
      </s-button>
      {actionsData?.error && (
        <s-banner tone="critical">{actionsData.error}</s-banner>
      )}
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

      <s-text-area
        label="Note"
        placeholder="e.g. Model is 180cm, wearing M"
        value={note}
        onInput={(e) => setNote(e.currentTarget.value)}
      />
    </s-page>
  );
}
