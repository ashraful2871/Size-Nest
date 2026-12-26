import { useState } from "react";
import type {
  LinksFunction,
  LoaderFunctionArgs,
  MetaFunction,
} from "react-router";
import { redirect } from "react-router";
import { SUPPORT_EMAIL } from "../../constants";

// Shopify admin থেকে store এর তথ্য সহ এলে সরাসরি app এ পাঠাও
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  if (url.searchParams.get("shop")) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }
  return null;
};

export const meta: MetaFunction = () => [
  { title: "SizeNest: Size charts for Shopify" },
  {
    name: "description",
    content:
      "Add clear size charts to your Shopify product pages. Templates, spreadsheet paste, live preview and a cm/inch switch for shoppers.",
  },
];

export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=DM+Sans:wght@400;500;600&display=swap",
  },
];

// ==================== Demo chart data ====================
const DEMO_HEADERS = ["Size", "Chest", "Length", "Sleeve"];
const DEMO_ROWS = [
  ["S", 96, 70, 62],
  ["M", 101, 72, 63],
  ["L", 106, 74, 64],
  ["XL", 111, 76, 65],
] as const;

const FEATURES = [
  {
    title: "Ready-made templates",
    text: "Start from men's tops, women's clothing, jeans, shoes, kids or belts, then adjust the numbers to your brand.",
    icon: "M4 5h16M4 12h16M4 19h10",
  },
  {
    title: "Paste from a spreadsheet",
    text: "Copy your size table from Excel or Google Sheets and paste it in one step. No retyping.",
    icon: "M4 4h16v16H4zM4 10h16M10 4v16",
  },
  {
    title: "Live preview",
    text: "See exactly how the chart looks to shoppers on desktop and mobile while you edit.",
    icon: "M3 5h18v11H3zM8 20h8M12 16v4",
  },
  {
    title: "cm and inch for shoppers",
    text: "Shoppers switch units with one tap. Size names stay the same, measurements convert.",
    icon: "M7 7h10l-3-3M17 17H7l3 3",
  },
  {
    title: "Assign to many products",
    text: "Pick every product that uses a chart in one go, right from the chart editor.",
    icon: "M4 7h7v7H4zM13 4h7v7h-7zM13 13h7v7h-7z",
  },
  {
    title: "Fits your theme",
    text: "Add the Size guide as a theme block, then set the button text and accent color in the theme editor.",
    icon: "M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2v-1a2 2 0 0 1 2-2h1a4 4 0 0 0 4-4A9 9 0 0 0 12 3z",
  },
];

const STEPS = [
  {
    title: "Create a chart",
    text: "Pick a template or paste your table from a spreadsheet.",
  },
  {
    title: "Choose products",
    text: "Select which products should show this size chart.",
  },
  {
    title: "Add it to your theme",
    text: "One click opens your theme editor with the Size guide ready. Just save.",
  },
];

const FAQS = [
  {
    q: "Does it work with my theme?",
    a: "SizeNest adds a Size guide block through Shopify's theme app extensions, so it works with Online Store 2.0 themes that support app blocks.",
  },
  {
    q: "Can shoppers switch between cm and inch?",
    a: "Yes. The popup has a cm / inch switch. Measurements convert automatically, and size names like S, M or EU 40 stay as they are.",
  },
  {
    q: "What happens to my charts if I uninstall?",
    a: "Your size charts are stored in your Shopify store as app data. Uninstalling removes them along with the app.",
  },
];

function toInch(cm: number) {
  return Math.round((cm / 2.54) * 10) / 10;
}

function scrollToSection(e: React.MouseEvent<HTMLAnchorElement>) {
  const id = e.currentTarget.getAttribute("href")?.replace("#", "");
  const target = id ? document.getElementById(id) : null;
  if (!target) return;

  e.preventDefault();

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  target.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });

  window.history.replaceState(window.history.state, "", `#${id}`);
}

// ==================== Components ====================
function Icon({ d }: { d: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DemoPopup() {
  const [unit, setUnit] = useState<"cm" | "inch">("cm");

  return (
    <div className="lp-demo" aria-label="Interactive size chart example">
      <div className="lp-demo-head">
        <div>
          <div className="lp-demo-title">Men&apos;s Tops</div>
          <div className="lp-demo-sub">
            All measurements in {unit} · 4 sizes
          </div>
        </div>
        <div className="lp-pill" role="group" aria-label="Measurement unit">
          {(["cm", "inch"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              className={unit === u ? "is-on" : ""}
              onClick={() => setUnit(u)}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <table className="lp-table">
        <thead>
          <tr>
            {DEMO_HEADERS.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DEMO_ROWS.map(([size, ...values]) => (
            <tr key={size}>
              <th scope="row">{size}</th>
              {values.map((v, i) => (
                <td key={i}>{unit === "cm" ? v : toInch(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="lp-demo-note">Body measurements. Between sizes? Size up.</p>
    </div>
  );
}

// ==================== Page ====================
export default function Landing() {
  return (
    <div className="lp">
      <style>{`
        :root {
          --cream: #f5f1eb;
          --ink: #1c1c1a;
          --muted: #5f5e58;
          --olive: #5c6b4e;
          --sand: #e4dccf;
          --card: #fffdf9;
        }
        * { box-sizing: border-box; }
        body { margin: 0; }
        .lp {
          background: var(--cream);
          color: var(--ink);
          font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          line-height: 1.5;
          overflow-x: hidden;
        }
        .lp a { color: inherit; }
        .lp-wrap { max-width: 1160px; margin: 0 auto; padding: 0 24px; }
        .lp-serif { font-family: "Fraunces", Georgia, serif; font-weight: 600; letter-spacing: -0.02em; }

        /* ---------- Nav ---------- */
        .lp-nav { display: flex; align-items: center; justify-content: space-between; padding: 22px 0; }
        .lp-brand { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 18px; text-decoration: none; }
        .lp-mark {
          width: 32px; height: 32px; border-radius: 9px; background: var(--ink);
          display: grid; place-items: center; color: var(--cream);
        }
        .lp-links { display: flex; align-items: center; gap: 28px; font-size: 15px; }
        .lp-links a { text-decoration: none; color: var(--muted); transition: color 150ms ease; }
        .lp-links a:hover { color: var(--ink); }

        .lp-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 22px; border-radius: 999px; font-weight: 600; font-size: 15px;
          text-decoration: none; border: 1px solid var(--ink);
          transition: transform 150ms ease, background 150ms ease, color 150ms ease;
        }
        .lp-btn:hover { transform: translateY(-1px); }
        .lp-btn:focus-visible { outline: 3px solid var(--olive); outline-offset: 3px; }
        .lp-btn--dark { background: var(--ink); color: var(--cream) !important; }
        .lp-btn--ghost { background: transparent; }
        .lp-btn--light { background: var(--cream); color: var(--ink) !important; border-color: var(--cream); }

        /* ---------- Hero ---------- */
        .lp-hero {
          display: grid; grid-template-columns: 1.05fr 1fr; gap: 56px;
          align-items: center; padding: 56px 0 96px;
        }
        .lp-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 6px 14px; border-radius: 999px; background: var(--card);
          border: 1px solid var(--sand); font-size: 13px; font-weight: 500; color: var(--olive);
        }
        .lp-eyebrow i { width: 7px; height: 7px; border-radius: 50%; background: var(--olive); }
        .lp-hero h1 { font-size: clamp(44px, 6.2vw, 76px); line-height: 1.02; margin: 22px 0 20px; }
        .lp-hero h1 em { font-style: italic; color: var(--olive); }
        .lp-lead { font-size: 19px; color: var(--muted); max-width: 500px; margin: 0 0 32px; }
        .lp-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
        .lp-small { font-size: 14px; color: var(--muted); margin-top: 18px; }

        .lp-stage { position: relative; }
        .lp-stage::before {
          content: ""; position: absolute; inset: 8% -6% -6% 10%;
          background: radial-gradient(circle at 60% 40%, #dcd3c3 0%, transparent 70%);
          z-index: 0;
        }

        /* ---------- Demo popup ---------- */
        .lp-demo {
          position: relative; z-index: 1;
          background: #fff; border-radius: 22px; padding: 26px;
          box-shadow: 0 30px 60px -20px rgba(28, 28, 26, 0.25), 0 0 0 1px rgba(28, 28, 26, 0.05);
          transform: rotate(-1.2deg);
        }
        .lp-demo-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 18px; }
        .lp-demo-title { font-family: "Fraunces", Georgia, serif; font-size: 24px; font-weight: 600; }
        .lp-demo-sub { font-size: 13px; color: var(--muted); margin-top: 2px; }
        .lp-pill { display: inline-flex; border: 1px solid var(--ink); border-radius: 999px; overflow: hidden; flex-shrink: 0; }
        .lp-pill button {
          border: 0; background: transparent; padding: 7px 16px; font: inherit; font-size: 13px;
          cursor: pointer; color: var(--ink); transition: background 150ms ease, color 150ms ease;
        }
        .lp-pill button.is-on { background: var(--ink); color: #fff; }
        .lp-pill button:focus-visible { outline: 2px solid var(--olive); outline-offset: -2px; }
        .lp-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 15px; text-align: center; }
        .lp-table thead th { background: var(--ink); color: #fff; font-weight: 500; padding: 12px 8px; }
        .lp-table thead th:first-child { border-radius: 10px 0 0 10px; }
        .lp-table thead th:last-child { border-radius: 0 10px 10px 0; }
        .lp-table tbody th, .lp-table tbody td { padding: 12px 8px; border-bottom: 1px solid #efebe4; font-variant-numeric: tabular-nums; }
        .lp-table tbody th { font-weight: 600; }
        .lp-table tbody tr:nth-child(even) th, .lp-table tbody tr:nth-child(even) td { background: #faf8f4; }
        .lp-table tbody tr:last-child th, .lp-table tbody tr:last-child td { border-bottom: 0; }
        .lp-demo-note { margin: 16px 0 0; padding-top: 14px; border-top: 1px solid #efebe4; font-size: 13px; color: var(--muted); }

        .lp-float {
          position: absolute; z-index: 2;
          display: flex; align-items: center; gap: 10px;
          background: var(--card); border: 1px solid var(--sand); border-radius: 14px;
          padding: 10px 14px; font-size: 13px; font-weight: 500;
          box-shadow: 0 12px 30px -12px rgba(28, 28, 26, 0.25);
          animation: lp-float 6s ease-in-out infinite;
        }
        .lp-float b {
          width: 24px; height: 24px; border-radius: 8px; display: grid; place-items: center;
          background: var(--olive); color: #fff; font-size: 13px;
        }
        .lp-float--a { left: -28px; bottom: 36px; }
        .lp-float--b { right: -18px; top: -18px; animation-delay: -3s; }
        @keyframes lp-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        /* ---------- Sections ---------- */
        .lp-section { padding: 96px 0; }
        .lp-section { padding: 96px 0; scroll-margin-top: 16px; }
        .lp-section--white { background: var(--card); border-top: 1px solid var(--sand); border-bottom: 1px solid var(--sand); }
        .lp-kicker { font-size: 13px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--olive); }
        .lp-h2 { font-size: clamp(32px, 4vw, 46px); line-height: 1.1; margin: 12px 0 14px; max-width: 640px; }
        .lp-intro { color: var(--muted); font-size: 17px; max-width: 560px; margin: 0 0 48px; }

        .lp-features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .lp-feature {
          background: var(--cream); border: 1px solid var(--sand); border-radius: 18px; padding: 26px;
          transition: transform 200ms ease, box-shadow 200ms ease;
        }
        .lp-feature:hover { transform: translateY(-3px); box-shadow: 0 18px 40px -24px rgba(28, 28, 26, 0.35); }
        .lp-icon {
          width: 44px; height: 44px; border-radius: 12px; background: var(--ink); color: var(--cream);
          display: grid; place-items: center; margin-bottom: 18px;
        }
        .lp-feature h3 { margin: 0 0 8px; font-size: 18px; }
        .lp-feature p { margin: 0; color: var(--muted); font-size: 15px; }

        .lp-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; counter-reset: step; }
        .lp-step { position: relative; padding-top: 64px; }
        .lp-step::before {
          counter-increment: step; content: counter(step);
          position: absolute; top: 0; left: 0;
          width: 46px; height: 46px; border-radius: 50%;
          display: grid; place-items: center;
          font-family: "Fraunces", Georgia, serif; font-size: 20px; font-weight: 600;
          background: var(--card); border: 1px solid var(--sand);
        }
        .lp-step h3 { margin: 0 0 8px; font-size: 20px; }
        .lp-step p { margin: 0; color: var(--muted); }

        .lp-faq { max-width: 760px; }
        .lp-faq details { border-bottom: 1px solid var(--sand); padding: 20px 0; }
        .lp-faq summary {
          cursor: pointer; list-style: none; font-weight: 600; font-size: 18px;
          display: flex; justify-content: space-between; gap: 16px;
        }
        .lp-faq summary::-webkit-details-marker { display: none; }
        .lp-faq summary::after { content: "+"; font-size: 22px; color: var(--olive); transition: transform 200ms ease; }
        .lp-faq details[open] summary::after { transform: rotate(45deg); }
        .lp-faq summary:focus-visible { outline: 2px solid var(--olive); outline-offset: 4px; border-radius: 4px; }
        .lp-faq p { margin: 10px 0 0; color: var(--muted); }

        /* ---------- CTA + footer ---------- */
        .lp-cta {
          background: var(--ink); color: var(--cream); border-radius: 28px;
          padding: 64px 40px; text-align: center; margin: 0 0 72px;
        }
        .lp-cta h2 { font-size: clamp(30px, 4vw, 44px); margin: 0 0 12px; }
        .lp-cta p { margin: 0 auto 28px; color: #c9c4ba; max-width: 520px; }

        .lp-footer {
          display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px;
          padding: 28px 0 40px; border-top: 1px solid var(--sand); font-size: 14px; color: var(--muted);
        }
        .lp-footer nav { display: flex; gap: 20px; flex-wrap: wrap; }

        /* ---------- Responsive ---------- */
        @media (max-width: 900px) {
          .lp-hero { grid-template-columns: 1fr; padding-bottom: 72px; }
          .lp-features { grid-template-columns: 1fr 1fr; }
          .lp-steps { grid-template-columns: 1fr; }
          .lp-links a:not(.lp-btn) { display: none; }
          .lp-float--a { left: 8px; }
          .lp-float--b { right: 8px; }
        }
        @media (max-width: 600px) {
          .lp-features { grid-template-columns: 1fr; }
          .lp-section { padding: 72px 0; }
          .lp-demo { padding: 18px; transform: none; }
          .lp-cta { padding: 48px 24px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lp-float { animation: none; }
          .lp-btn, .lp-feature, .lp-pill button, .lp-faq summary::after { transition: none; }
        }
      `}</style>

      {/* ==================== Nav ==================== */}
      <div className="lp-wrap">
        <nav className="lp-nav" aria-label="Main">
          <a className="lp-brand" href="/">
            <span className="lp-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 6h16M4 12h10M4 18h6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            SizeNest
          </a>
          <div className="lp-links">
            <a href="#features" onClick={scrollToSection}>
              Features
            </a>
            <a href="#how" onClick={scrollToSection}>
              How it works
            </a>
            <a href="#faq" onClick={scrollToSection}>
              FAQ
            </a>
            <a
              className="lp-btn lp-btn--dark"
              href="#how"
              onClick={scrollToSection}
            >
              Get started
            </a>
          </div>
        </nav>
      </div>

      {/* ==================== Hero ==================== */}
      <header className="lp-wrap">
        <div className="lp-hero">
          <div>
            <span className="lp-eyebrow">
              <i aria-hidden="true" />
              Size charts for Shopify
            </span>
            <h1 className="lp-serif">
              Size charts your shoppers will <em>actually</em> use.
            </h1>
            <p className="lp-lead">
              SizeNest adds a clean size guide to your product pages, with a
              one-tap cm and inch switch. Set it up in minutes from ready-made
              templates or your own spreadsheet.
            </p>
            <div className="lp-actions">
              <a
                className="lp-btn lp-btn--dark"
                href="#how"
                onClick={scrollToSection}
              >
                See how it works →
              </a>
              <a
                className="lp-btn lp-btn--ghost"
                href="#features"
                onClick={scrollToSection}
              >
                Explore features
              </a>
            </div>
            <p className="lp-small">
              Try the switch on the chart. That&apos;s what your shoppers see.
            </p>
          </div>

          <div className="lp-stage">
            <DemoPopup />
            <div className="lp-float lp-float--a" aria-hidden="true">
              <b>✓</b>Pasted from Google Sheets
            </div>
            <div className="lp-float lp-float--b" aria-hidden="true">
              <b>⇄</b>cm / inch
            </div>
          </div>
        </div>
      </header>

      {/* ==================== Features ==================== */}
      <section id="features" className="lp-section lp-section--white">
        <div className="lp-wrap">
          <div className="lp-kicker">Features</div>
          <h2 className="lp-h2 lp-serif">
            Everything you need for clear sizing
          </h2>
          <p className="lp-intro">
            Build a chart once, show it on every product that needs it, and keep
            it easy for shoppers to read.
          </p>
          <div className="lp-features">
            {FEATURES.map((f) => (
              <article className="lp-feature" key={f.title}>
                <div className="lp-icon">
                  <Icon d={f.icon} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== How it works ==================== */}
      <section id="how" className="lp-section">
        <div className="lp-wrap">
          <div className="lp-kicker">How it works</div>
          <h2 className="lp-h2 lp-serif">Live on your store in three steps</h2>
          <p className="lp-intro">
            Install SizeNest from the Shopify App Store, then open it from your
            Shopify admin.
          </p>
          <div className="lp-steps">
            {STEPS.map((s) => (
              <div className="lp-step" key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section id="faq" className="lp-section lp-section--white">
        <div className="lp-wrap">
          <div className="lp-kicker">FAQ</div>
          <h2 className="lp-h2 lp-serif">Questions, answered</h2>
          <div className="lp-faq">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CTA + Footer ==================== */}
      <div className="lp-wrap" style={{ paddingTop: 96 }}>
        <section className="lp-cta">
          <h2 className="lp-serif">Help shoppers pick the right size</h2>
          <p>Questions before you install? We&apos;re happy to help.</p>
          <a className="lp-btn lp-btn--light" href={`mailto:${SUPPORT_EMAIL}`}>
            Contact support
          </a>
        </section>

        <footer className="lp-footer">
          <span>© {new Date().getFullYear()} SizeNest</span>
          <nav aria-label="Footer">
            <a href="/privacy">Privacy policy</a>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
