import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import {
  isRouteErrorResponse,
  Link,
  Outlet,
  useLoaderData,
  useNavigation,
  useRouteError,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";
import { BILLING_ENABLED } from "app/plan.server";
import { NavMenu, useAppBridge } from "@shopify/app-bridge-react";
import { useEffect } from "react";

function LoadingIndicator() {
  const shopify = useAppBridge();
  const navigation = useNavigation();

  useEffect(() => {
    shopify.loading(navigation.state !== "idle");
  }, [navigation.state, shopify]);

  return null;
}
export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  // eslint-disable-next-line no-undef
  return {
    apiKey: process.env.SHOPIFY_API_KEY || "",
    billingEnabled: BILLING_ENABLED,
  };
};

export default function App() {
  const { apiKey, billingEnabled } = useLoaderData<typeof loader>();

  return (
    <AppProvider apiKey={apiKey}>
      <LoadingIndicator />
      <NavMenu>
        <Link to="/app" rel="home">
          Home
        </Link>
        <Link to="/app/size-charts">Size Charts</Link>
        {billingEnabled && <Link to="/app/billing">Plan</Link>}
      </NavMenu>
      <Outlet />
    </AppProvider>
  );
}
function RecoverByReload() {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    let lastReload = 0;
    try {
      lastReload = Number(sessionStorage.getItem("sizenest-reload-at") || 0);
    } catch {
      // storage বন্ধ থাকলে কিছু না
    }

    if (Date.now() - lastReload < 10_000) {
      setStuck(true); // একটু আগেই reload হয়েছে, আবার না
      return;
    }

    try {
      sessionStorage.setItem("sizenest-reload-at", String(Date.now()));
    } catch {
      // ?nothing
    }
    window.location.reload();
  }, []);

  if (stuck) {
    return (
      <s-page heading="Something went wrong">
        <s-section>
          <s-paragraph>
            We couldn&apos;t load this page. Please refresh to try again.
          </s-paragraph>
          <s-button variant="primary" onClick={() => window.location.reload()}>
            Refresh
          </s-button>
        </s-section>
      </s-page>
    );
  }

  return <div style={{ padding: 24 }}>Loading…</div>;
}

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    if (error.status === 200) {
      if (typeof error.data === "string" && error.data.includes("<script")) {
        return <div dangerouslySetInnerHTML={{ __html: error.data }} />;
      }
      return <RecoverByReload />;
    }

    if (error.status === 401) {
      return <div style={{ padding: 24 }}>Handling response</div>;
    }

    if (error.status === 404) {
      return (
        <s-page heading="Not found">
          <s-section>
            <s-paragraph>We couldn&apos;t find that size chart.</s-paragraph>
            <s-button href="/app/size-charts">Back to size charts</s-button>
          </s-section>
        </s-page>
      );
    }
  }

  return boundary.error(error);
}
export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
