import { BILLING_ENABLED } from "app/plan.server";
import { authenticate, PRO_PLAN } from "app/shopify.server";
import {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  useLoaderData,
  useNavigation,
  useSubmit,
} from "react-router";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing, redirect } = await authenticate.admin(request);

  if (!BILLING_ENABLED) {
    return redirect("/app");
  }

  const { hasActivePayment, appSubscriptions } = await billing.check({
    plans: [PRO_PLAN],
    isTest: true,
  });
  return {
    isPro: hasActivePayment,
    subscriptionId: appSubscriptions[0]?.id ?? "",
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { billing } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "upgrade") {
    try {
      await billing.request({ plan: PRO_PLAN, isTest: true });
    } catch (error) {
      if (error instanceof Response) throw error;

      console.log(
        "BILLING ERROR:",
        JSON.stringify((error as { errorData?: unknown }).errorData, null, 2),
      );
      return null;
    }
  }

  if (intent === "cancel") {
    await billing.cancel({
      subscriptionId: String(formData.get("subscriptionId")),
      isTest: true,
      prorate: true,
    });
  }
  return null;
};

const Billing = () => {
  const { isPro, subscriptionId } = useLoaderData<typeof loader>();
  const submit = useSubmit();
  const navigation = useNavigation();
  const busy = navigation.state === "submitting";

  return (
    <s-page heading="Plan">
      <s-section heading="Your plan">
        <s-paragraph>
          Current plan:{" "}
          <s-badge tone={isPro ? "success" : undefined}>
            {isPro ? "Pro" : "Free"}
          </s-badge>
        </s-paragraph>
      </s-section>

      <s-section heading="Free">
        <s-unordered-list>
          <s-list-item>1 size chart</s-list-item>
          <s-list-item>Storefront popup and cm/inch toggle</s-list-item>
        </s-unordered-list>
      </s-section>

      <s-section heading="Pro: $4.99 / month">
        <s-unordered-list>
          <s-list-item>Unlimited size charts</s-list-item>
          <s-list-item>7-day free trial</s-list-item>
        </s-unordered-list>

        {isPro ? (
          <s-button
            tone="critical"
            loading={busy}
            onClick={() =>
              submit({ intent: "cancel", subscriptionId }, { method: "post" })
            }
          >
            Cancel Pro
          </s-button>
        ) : (
          <s-button
            variant="primary"
            loading={busy}
            onClick={() => submit({ intent: "upgrade" }, { method: "post" })}
          >
            Upgrade to Pro
          </s-button>
        )}
      </s-section>
    </s-page>
  );
};

export default Billing;
