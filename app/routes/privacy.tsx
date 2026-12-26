import { SUPPORT_EMAIL } from "app/constants";
import type { MetaFunction } from "react-router";

export const meta: MetaFunction = () => [
  { title: "Privacy Policy – SizeNest" },
];

const CONTACT_EMAIL = SUPPORT_EMAIL;
const LAST_UPDATED = "December 24, 2026";

export default function Privacy() {
  return (
    <main
      style={{
        maxWidth: 760,
        margin: "0 auto",
        padding: "48px 20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        lineHeight: 1.7,
        color: "#1a1a1a",
      }}
    >
      <h1>SizeNest Privacy Policy</h1>
      <p>
        <em>Last updated: {LAST_UPDATED}</em>
      </p>

      <p>
        SizeNest (&quot;the App&quot;) helps Shopify merchants create size
        charts and display them on their product pages. This Privacy Policy
        explains what information the App collects, how it is used, and your
        rights regarding that information.
      </p>

      <h2>1. Information we collect</h2>
      <p>When a merchant installs the App, we collect and store:</p>
      <ul>
        <li>
          <strong>Store information:</strong> the store&apos;s myshopify domain
          and an access token provided by Shopify, which allows the App to work
          with the store.
        </li>
      </ul>
      <p>
        Size charts and their product assignments are stored inside the
        merchant&apos;s own Shopify store (as Shopify metaobjects and
        metafields), not on our servers.
      </p>
      <p>
        <strong>
          We do not collect any personal information about your customers.
        </strong>{" "}
        The size chart shown on your storefront does not track visitors, use
        cookies, or send data to any external server.
      </p>

      <h2>2. How we use information</h2>
      <p>We use the information above only to:</p>
      <ul>
        <li>
          Provide the App&apos;s features (creating, editing and displaying size
          charts)
        </li>
        <li>Authenticate the store and keep the App secure</li>
        <li>Respond to support requests</li>
      </ul>
      <p>
        We do not sell, rent, or share your information with third parties for
        marketing.
      </p>

      <h2>3. Shopify data access</h2>
      <p>The App requests only the access it needs to work:</p>
      <ul>
        <li>
          <strong>Products:</strong> to attach a size chart to selected products
        </li>
        <li>
          <strong>Metaobjects:</strong> to save and manage size charts in your
          store
        </li>
      </ul>

      <h2>4. Data storage and security</h2>
      <p>
        Store information is kept in a secured database on our hosting server.
        All connections use HTTPS encryption, and access to our systems is
        restricted.
      </p>

      <h2>5. Data retention and deletion</h2>
      <ul>
        <li>
          When you uninstall the App, we delete your store&apos;s session and
          access token from our database.
        </li>
        <li>
          Size charts created by the App are removed from your store by Shopify
          when the App is uninstalled.
        </li>
        <li>
          We respond to Shopify&apos;s privacy (GDPR) requests, including
          customer data requests, customer data deletion and store data
          deletion.
        </li>
      </ul>

      <h2>6. Your rights</h2>
      <p>
        You may request access to, or deletion of, any information we hold about
        your store at any time by contacting us at the email below.
      </p>

      <h2>7. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The &quot;Last
        updated&quot; date above shows when it was last changed.
      </p>

      <h2>8. Contact</h2>
      <p>
        If you have any questions about this Privacy Policy, contact us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </main>
  );
}
