import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import {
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

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
