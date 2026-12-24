import { useAppBridge } from "@shopify/app-bridge-react";
import { useNavigation, useSubmit } from "react-router";

type Product = { id: string; title: string };

const ProductAssignment = ({ products }: { products: Product[] }) => {
  const shopify = useAppBridge();
  const submit = useSubmit();
  const navigation = useNavigation();

  const isAssigning =
    navigation.state === "submitting" &&
    navigation.formData?.get("intent") === "assign";

  const openPicker = async () => {
    const selected = await shopify.resourcePicker({
      type: "product",
      multiple: true,
      selectionIds: products.map((p) => ({ id: p.id })),
    });

    if (!selected) return;

    const selectedIds = selected.map((p) => p.id);
    // console.log("Selected Product:", selectedIds);
    submit(
      {
        intent: "assign",
        selectedIds: JSON.stringify(selectedIds),
        previousIds: JSON.stringify(products.map((p) => p.id)),
      },
      {
        method: "post",
      },
    );
  };

  return (
    <s-section heading="Products using this chart">
      {products.length === 0 ? (
        <s-paragraph>
          This chart hasn&apos;t been added to any products yet.
        </s-paragraph>
      ) : (
        <s-unordered-list>
          {products.map((p) => (
            <s-list-item key={p.id}>{p.title}</s-list-item>
          ))}
        </s-unordered-list>
      )}
      <s-button onClick={openPicker} loading={isAssigning}>
        {" "}
        Select products
      </s-button>
    </s-section>
  );
};

export default ProductAssignment;
