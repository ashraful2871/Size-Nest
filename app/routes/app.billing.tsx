import { Modal, TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import {
  redirect,
  useLoaderData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { authenticate, PRO_PLAN } from "../shopify.server";
import { BILLING_ENABLED, FREE_CHART_LIMIT } from "../plan.server";

const CANCEL_MODAL_ID = "cancel-plan-modal";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  if (!BILLING_ENABLED) throw redirect("/app");

  const { admin, billing } = await authenticate.admin(request);

  const { hasActivePayment, appSubscriptions } = await billing.check({
    plans: [PRO_PLAN],
    isTest: true,
  });

  const response = await admin.graphql(`#graphql
    query ChartCount {
      metaobjectDefinitionByType(type: "$app:size_chart") {
        metaobjectsCount
      }
    }`);
  const json = await response.json();

  return {
    isPro: hasActivePayment,
    subscriptionId: appSubscriptions[0]?.id ?? null,
    chartCount: json.data?.metaobjectDefinitionByType?.metaobjectsCount ?? 0,
    freeLimit: FREE_CHART_LIMIT,
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { billing } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  try {
    if (intent === "upgrade") {
      await billing.request({ plan: PRO_PLAN, isTest: true });
    }

    if (intent === "cancel") {
      const subscriptionId = String(formData.get("subscriptionId") ?? "");
      await billing.cancel({ subscriptionId, isTest: true, prorate: true });
      return redirect("/app/billing");
    }
  } catch (error) {
    if (error instanceof Response) throw error;
    console.error("Billing error:", error);
    return { error: "Something went wrong. Please try again." };
  }

  return null;
};

function Check({ included = true }: { included?: boolean }) {
  return (
    <span className={`sb-check ${included ? "" : "is-off"}`} aria-hidden="true">
      {included ? "✓" : "–"}
    </span>
  );
}

function BillingStyles() {
  return (
    <style>{`
      .sb-wrap {
        width: 100%;
        max-width: 960px;
        margin-inline: auto;
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      /* ---------- Hero ---------- */
      .sb-hero { text-align: center; padding: 8px 0 4px; }
      .sb-hero h2 { margin: 0 0 6px; font-size: 26px; font-weight: 650; }
      .sb-hero p { margin: 0; color: #616161; font-size: 15px; }

      /* ---------- Usage ---------- */
      .sb-usage {
        padding: 18px 20px;
        border: 1px solid #e3e3e3;
        border-radius: 14px;
        background: #fff;
      }
      .sb-usage-top {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 10px;
      }
      .sb-usage-label { font-weight: 600; }
      .sb-usage-num { font-size: 13px; color: #616161; }
      .sb-bar {
        height: 8px;
        border-radius: 999px;
        background: #ececec;
        overflow: hidden;
      }
      .sb-bar > div {
        height: 100%;
        border-radius: 999px;
        background: #1c1c1a;
        transition: width 400ms ease;
      }
      .sb-bar.is-full > div { background: #b4570b; }
      .sb-usage-note { margin-top: 10px; font-size: 13px; color: #616161; }
      .sb-usage-note.is-full { color: #8a4300; }

      /* ---------- Plan cards ---------- */
      .sb-plans {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 20px;
        align-items: stretch;
      }
      .sb-plan {
        position: relative;
        display: flex;
        flex-direction: column;
        padding: 26px;
        border: 1px solid #e3e3e3;
        border-radius: 18px;
        background: #fff;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      }
      .sb-plan.is-featured {
        border: 2px solid #1c1c1a;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.10);
      }
      .sb-ribbon {
        position: absolute;
        top: -12px;
        right: 20px;
        padding: 4px 12px;
        border-radius: 999px;
        background: #1c1c1a;
        color: #fff;
        font-size: 12px;
        font-weight: 600;
      }
      .sb-plan-name { font-size: 15px; font-weight: 600; color: #616161; }
      .sb-price { display: flex; align-items: baseline; gap: 6px; margin: 8px 0 4px; }
      .sb-price strong { font-size: 40px; font-weight: 700; line-height: 1; }
      .sb-price span { color: #616161; font-size: 14px; }
      .sb-plan-desc { color: #616161; font-size: 13px; margin-bottom: 18px; }

      .sb-features {
        list-style: none;
        margin: 0 0 22px;
        padding: 18px 0 0;
        border-top: 1px solid #f1f1f1;
        display: flex;
        flex-direction: column;
        gap: 12px;
        flex: 1;
      }
      .sb-features li { display: flex; align-items: center; gap: 10px; font-size: 14px; }
      .sb-features li.is-off { color: #8a8a8a; }
      .sb-check {
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: #e3f5ea;
        color: #1a6b43;
        font-size: 12px;
        font-weight: 700;
      }
      .sb-check.is-off { background: #f1f1f1; color: #8a8a8a; }

      .sb-current {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 9px 12px;
        border-radius: 10px;
        background: #f3f3f3;
        color: #616161;
        font-size: 13px;
        font-weight: 600;
      }
      .sb-actions { display: flex; flex-direction: column; gap: 8px; }

      .sb-trust {
        text-align: center;
        font-size: 13px;
        color: #8a8a8a;
      }

      /* ---------- FAQ ---------- */
      .sb-faq details {
        border-bottom: 1px solid #f1f1f1;
        padding: 14px 0;
      }
      .sb-faq details:last-child { border-bottom: none; }
      .sb-faq summary {
        cursor: pointer;
        font-weight: 600;
        list-style: none;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .sb-faq summary::-webkit-details-marker { display: none; }
      .sb-faq summary::after {
        content: "+";
        font-size: 18px;
        color: #8a8a8a;
        transition: transform 200ms ease;
      }
      .sb-faq details[open] summary::after { transform: rotate(45deg); }
      .sb-faq summary:focus-visible { outline: 2px solid #005bd3; border-radius: 4px; }
      .sb-faq p { margin: 8px 0 0; color: #616161; font-size: 14px; line-height: 1.5; }

      @media (prefers-reduced-motion: reduce) {
        .sb-bar > div, .sb-faq summary::after { transition: none; }
      }
    `}</style>
  );
}

export default function Billing() {
  const { isPro, subscriptionId, chartCount, freeLimit } =
    useLoaderData<typeof loader>();
  const submit = useSubmit();
  const navigation = useNavigation();
  const shopify = useAppBridge();

  const pendingIntent = navigation.formData?.get("intent");
  const usagePercent = Math.min(
    100,
    Math.round((chartCount / freeLimit) * 100),
  );
  const atLimit = !isPro && chartCount >= freeLimit;

  const upgrade = () => submit({ intent: "upgrade" }, { method: "post" });

  const confirmCancel = async () => {
    await shopify.modal.hide(CANCEL_MODAL_ID);
    submit(
      { intent: "cancel", subscriptionId: subscriptionId ?? "" },
      { method: "post" },
    );
  };

  return (
    <s-page heading="Plan" inlineSize="large">
      <BillingStyles />

      <div className="sb-wrap">
        <div className="sb-hero">
          <h2>{isPro ? "You're on Pro 🎉" : "Choose your plan"}</h2>
          <p>
            {isPro
              ? "Thanks for supporting SizeNest. Create as many size charts as you need."
              : "Start free. Upgrade when you need more size charts."}
          </p>
        </div>

        {!isPro && (
          <div className="sb-usage">
            <div className="sb-usage-top">
              <span className="sb-usage-label">Size charts used</span>
              <span className="sb-usage-num">
                {chartCount} of {freeLimit}
              </span>
            </div>
            <div
              className={`sb-bar ${atLimit ? "is-full" : ""}`}
              role="progressbar"
              aria-valuenow={chartCount}
              aria-valuemin={0}
              aria-valuemax={freeLimit}
              aria-label="Size charts used"
            >
              <div style={{ width: `${usagePercent}%` }} />
            </div>
            <div className={`sb-usage-note ${atLimit ? "is-full" : ""}`}>
              {atLimit
                ? "You've reached the Free plan limit. Upgrade to Pro to create more size charts."
                : `You can create ${freeLimit - chartCount} more size chart${freeLimit - chartCount === 1 ? "" : "s"} on the Free plan.`}
            </div>
          </div>
        )}

        <div className="sb-plans">
          {/* Free */}
          <div className="sb-plan">
            <div className="sb-plan-name">Free</div>
            <div className="sb-price">
              <strong>$0</strong>
              <span>/ forever</span>
            </div>
            <div className="sb-plan-desc">For stores getting started.</div>

            <ul className="sb-features">
              <li>
                <Check /> {freeLimit} size chart
              </li>
              <li>
                <Check /> All ready-made templates
              </li>
              <li>
                <Check /> Paste from Excel or Google Sheets
              </li>
              <li>
                <Check /> Live desktop and mobile preview
              </li>
              <li>
                <Check /> Storefront popup with cm/inch switch
              </li>
              <li className="is-off">
                <Check included={false} /> Unlimited size charts
              </li>
            </ul>

            <div className="sb-actions">
              {!isPro ? (
                <span className="sb-current">✓ Current plan</span>
              ) : (
                <s-button
                  variant="tertiary"
                  onClick={() => shopify.modal.show(CANCEL_MODAL_ID)}
                >
                  Switch to Free
                </s-button>
              )}
            </div>
          </div>

          {/* Pro */}
          <div className="sb-plan is-featured">
            {!isPro && <span className="sb-ribbon">Recommended</span>}
            <div className="sb-plan-name">Pro</div>
            <div className="sb-price">
              <strong>$4.99</strong>
              <span>/ month</span>
            </div>
            <div className="sb-plan-desc">
              For stores with many product types.
            </div>

            <ul className="sb-features">
              <li>
                <Check /> Unlimited size charts
              </li>
              <li>
                <Check /> Everything in Free
              </li>
              <li>
                <Check /> 7-day free trial
              </li>
              <li>
                <Check /> Cancel anytime
              </li>
            </ul>

            <div className="sb-actions">
              {isPro ? (
                <span className="sb-current">✓ Current plan</span>
              ) : (
                <s-button
                  variant="primary"
                  onClick={upgrade}
                  loading={pendingIntent === "upgrade"}
                >
                  Start 7-day free trial
                </s-button>
              )}
            </div>
          </div>
        </div>

        <div className="sb-trust">
          🔒 Billed securely through Shopify · Cancel anytime from this page
        </div>

        <s-section heading="Frequently asked questions">
          <div className="sb-faq">
            <details>
              <summary>Will I be charged during the free trial?</summary>
              <p>
                No. You won&apos;t be charged for the first 7 days. If you
                cancel before the trial ends, you pay nothing.
              </p>
            </details>
            <details>
              <summary>How am I billed?</summary>
              <p>
                Charges appear on your regular Shopify invoice. You don&apos;t
                need to add a separate card.
              </p>
            </details>
            <details>
              <summary>
                What happens to my size charts if I switch to Free?
              </summary>
              <p>
                Your existing size charts stay on your store and keep working.
                You just won&apos;t be able to create new ones beyond the Free
                limit.
              </p>
            </details>
          </div>
        </s-section>
      </div>

      <Modal id={CANCEL_MODAL_ID}>
        <div style={{ padding: 16, lineHeight: 1.5 }}>
          <p style={{ margin: 0 }}>
            Your existing size charts will keep working, but you won&apos;t be
            able to create new ones beyond the Free limit.
          </p>
        </div>
        <TitleBar title="Switch to the Free plan?">
          <button variant="primary" tone="critical" onClick={confirmCancel}>
            Switch to Free
          </button>
          <button onClick={() => shopify.modal.hide(CANCEL_MODAL_ID)}>
            Keep Pro
          </button>
        </TitleBar>
      </Modal>
    </s-page>
  );
}
