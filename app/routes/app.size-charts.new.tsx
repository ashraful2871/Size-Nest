import { useState } from "react";

export default function NewSizeChart() {
  const [title, setTitle] = useState("");
  const [unit, setUnit] = useState("cm");
  const [note, setNote] = useState("");

  const handleSave = () => {
    console.log({ title, unit, note });
  };
  return (
    <s-page heading="New size chart">
      <s-link slot="breadcrumb-actions">Size Charts</s-link>
      <s-button slot="primary-action" variant="primary" onClick={handleSave}>
        Save
      </s-button>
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
