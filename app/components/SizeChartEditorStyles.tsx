export function SizeChartEditorStyles() {
  return (
    <style>{`
      /* =========================================================
         1. Page shell + two-column layout
         ========================================================= */
      .sn-shell {
        width: 100%;
        max-width: 1440px;
        margin-inline: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .sn-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.3fr) minmax(360px, 1fr);
        gap: 28px;
        align-items: start;
      }
      .sn-main {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-width: 0;
      }
      .sn-aside { min-width: 0; }
      .sn-sticky { position: sticky; top: 16px; }

      @media (max-width: 1000px) {
        .sn-layout { grid-template-columns: 1fr; }
        .sn-sticky { position: static; }
      }

      /* =========================================================
         2. Editor table
         ========================================================= */
      .sn-table-wrap {
        border: 1px solid #e3e3e3;
        border-radius: 12px;
        overflow-x: auto;
        background: #fff;
      }
      .sn-table {
        width: 100%;
        min-width: 480px;
        border-collapse: separate;
        border-spacing: 0;
      }
      .sn-table thead th {
        position: relative;
        background: #f7f7f7;
        padding: 10px 6px;
        border-bottom: 1px solid #e3e3e3;
        text-align: left;
        font-weight: 500;
      }
      .sn-table tbody td {
        padding: 6px;
        border-bottom: 1px solid #f1f1f1;
        vertical-align: middle;
      }
      .sn-table tbody tr:last-child td { border-bottom: none; }
      .sn-table tbody tr { transition: background 150ms ease; }
      .sn-table tbody tr:hover { background: #fafafa; }

      /* Column মুছার ছোট ⓧ: hover এ কোণায় ভেসে ওঠে */
      .sn-col-remove {
        position: absolute;
        top: 2px;
        right: 0;
        z-index: 1;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid #d4d4d4;
        border-radius: 50%;
        background: #fff;
        color: #616161;
        font-size: 13px;
        line-height: 1;
        cursor: pointer;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        opacity: 0;
        transform: scale(0.85);
        transition: opacity 150ms ease, transform 150ms ease, background 150ms ease;
      }
      .sn-table thead th:hover .sn-col-remove,
      .sn-col-remove:focus-visible {
        opacity: 1;
        transform: none;
      }
      .sn-col-remove:hover {
        background: #fff1f1;
        border-color: #f2b8b8;
        color: #c70a24;
      }
      .sn-col-remove:focus-visible { outline: 2px solid #005bd3; }

      /* Touch screen এ hover নেই, তাই সবসময় দেখাও */
      @media (hover: none) {
        .sn-col-remove { opacity: 1; transform: none; }
      }

      /* Drag handle */
      .sn-handle { opacity: 0.35; transition: opacity 150ms ease; }
      .sn-table tbody tr:hover .sn-handle,
      .sn-handle:focus-visible { opacity: 1; }
      .sn-handle:focus-visible { outline: 2px solid #005bd3; }

      /* Buttons under the table */
      .sn-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 12px;
      }
      .sn-toolbar-group { display: flex; gap: 8px; flex-wrap: wrap; }
      .sn-hint { font-size: 12px; color: #8a8a8a; margin-top: 8px; }

      /* =========================================================
         3. Device toggle (Desktop / Mobile)
         ========================================================= */
      .sn-device-toggle {
        display: inline-flex;
        gap: 2px;
        padding: 3px;
        margin-bottom: 14px;
        background: #f1f1f1;
        border-radius: 10px;
      }
      .sn-device-toggle button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: none;
        background: transparent;
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 13px;
        color: #616161;
        cursor: pointer;
        transition: background 150ms ease, color 150ms ease, box-shadow 150ms ease;
      }
      .sn-device-toggle button[aria-pressed="true"] {
        background: #fff;
        color: #1c1c1a;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
      }
      .sn-device-toggle button:focus-visible { outline: 2px solid #005bd3; }

      .sn-stage {
        display: flex;
        justify-content: center;
        padding: 20px;
        border-radius: 14px;
        background: radial-gradient(circle at 30% 20%, #fafafa, #ebebeb);
      }
      @keyframes sn-pop {
        from { opacity: 0; transform: translateY(8px) scale(0.98); }
        to   { opacity: 1; transform: none; }
      }

      /* Desktop browser window */
      .sn-frame-desktop {
        width: 100%;
        border-radius: 12px;
        overflow: hidden;
        background: #fff;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.14);
        animation: sn-pop 240ms ease-out;
      }
      .sn-frame-bar {
        display: flex;
        gap: 6px;
        padding: 10px 12px;
        background: #f3f3f3;
        border-bottom: 1px solid #e6e6e6;
      }
      .sn-frame-bar span { width: 9px; height: 9px; border-radius: 50%; }
      .sn-frame-bar span:nth-child(1) { background: #ff5f57; }
      .sn-frame-bar span:nth-child(2) { background: #febc2e; }
      .sn-frame-bar span:nth-child(3) { background: #28c840; }

      .sn-screen {
        position: relative;
        height: 480px;
        overflow: hidden;
        background: #fff;
      }

      /* Phone */
      .sn-frame-phone {
        width: 310px;
        padding: 10px;
        border-radius: 44px;
        background: #1c1c1a;
        box-shadow: 0 20px 44px rgba(0, 0, 0, 0.28);
        animation: sn-pop 240ms ease-out;
      }
      .sn-phone-screen { height: 620px; border-radius: 34px; }
      .sn-notch {
        position: absolute;
        top: 9px;
        left: 50%;
        transform: translateX(-50%);
        width: 84px;
        height: 22px;
        border-radius: 999px;
        background: #1c1c1a;
        z-index: 3;
      }

      .sn-mock {
        position: absolute;
        inset: 0;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
        padding: 16px;
      }
      .sn-phone-screen .sn-mock { grid-template-columns: 1fr; padding-top: 44px; }
      .sn-mock-img { min-height: 170px; border-radius: 10px; background: #ececec; }
      .sn-mock-lines { display: flex; flex-direction: column; gap: 8px; }
      .sn-mock-lines i { display: block; height: 10px; border-radius: 6px; background: #ececec; }
      .sn-mock-sizes { display: flex; gap: 6px; }
      .sn-mock-sizes i { width: 28px; height: 22px; border-radius: 6px; background: #ececec; }

      .sn-overlay {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 14px;
        background: rgba(28, 28, 26, 0.45);
      }

      .sn-card {
        width: 100%;
        max-width: 520px;
        max-height: 100%;
        overflow: auto;
        padding: 22px;
        border-radius: 16px;
        background: #fff;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.22);
        font-size: 14px;
      }
      .sn-card-title { font-size: 20px; font-weight: 600; margin-bottom: 14px; }
      .sn-card-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
        color: #616161;
        font-size: 13px;
      }
      .sn-pill {
        display: inline-flex;
        flex-shrink: 0;
        border: 1px solid #1c1c1a;
        border-radius: 999px;
        overflow: hidden;
      }
      .sn-pill button {
        border: none;
        background: transparent;
        padding: 6px 14px;
        font-size: 13px;
        color: #1c1c1a;
        cursor: pointer;
        transition: background 150ms ease, color 150ms ease;
      }
      .sn-pill button.is-active { background: #1c1c1a; color: #fff; }
      .sn-card-scroll { overflow-x: auto; }
      .sn-card-table { width: 100%; border-collapse: collapse; }
      .sn-card-table th {
        padding: 11px 12px;
        background: #1c1c1a;
        color: #fff;
        font-weight: 500;
        text-align: center;
        white-space: nowrap;
      }
      .sn-card-table th:first-child { border-radius: 8px 0 0 8px; }
      .sn-card-table th:last-child { border-radius: 0 8px 8px 0; }
      .sn-card-table td {
        padding: 11px 12px;
        text-align: center;
        border-bottom: 1px solid #eee;
        white-space: nowrap;
      }
      .sn-card-table tbody tr:nth-child(even) td { background: #f7f7f5; }
      .sn-card-note { margin: 14px 0 0; font-size: 13px; color: #616161; }


      .sn-card--mobile { padding: 16px; font-size: 13px; border-radius: 14px; }
      .sn-card--mobile .sn-card-title { font-size: 17px; }
      .sn-card--mobile .sn-card-table th,
      .sn-card--mobile .sn-card-table td { padding: 9px 8px; }

      @media (prefers-reduced-motion: reduce) {
        .sn-table tbody tr,
        .sn-handle,
        .sn-pill button,
        .sn-device-toggle button,
        .sn-col-remove { transition: none; }
        .sn-frame-desktop,
        .sn-frame-phone { animation: none; }
      }
    `}</style>
  );
}
