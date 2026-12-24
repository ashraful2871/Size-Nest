import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  return null;
};
export default function Index() {
  return (
    <s-page heading="Welcome to SizeNest">
      <s-section heading="Getting started">
        <s-unordered-list>
          <s-list-item>Create a chart from the Size Charts page.</s-list-item>
          <s-list-item>
            Open the chart and click &quot;Select products&quot; to assign it to
            products.
          </s-list-item>
          <s-list-item>
            Add the &quot;Size chart&quot; block to your product page from the
            Theme Editor.
          </s-list-item>
        </s-unordered-list>
        <s-button href="/app/size-charts" variant="primary">
          Go to Size Charts
        </s-button>
      </s-section>
    </s-page>
  );
}
