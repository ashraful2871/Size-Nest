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

  if (!title.trim()) {
    return { error: "title is required" };
  }

  const defaultChart = {
    headers: ["Size", "Chest", "Length"],
    rows: [
      ["S", "", ""],
      ["M", "", ""],
      ["L", "", ""],
    ],
  };
  const fields = [
    { key: "title", value: title },
    { key: "unit", value: unit },
    { key: "chart_data", value: JSON.stringify(defaultChart) },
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
  const submit = useSubmit();
  const actionsData = useActionData<typeof action>();
  const navigation = useNavigation();

  const isSaving = navigation.state === "submitting";

  const handleSave = () => {
    submit({ title, unit, note }, { method: "post" });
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

      <s-text-area
        label="Note"
        placeholder="e.g. Model is 180cm, wearing M"
        value={note}
        onInput={(e) => setNote(e.currentTarget.value)}
      />
    </s-page>
  );
}
