export function SizeChartEditorStyles() {
  return (
    <style>{`
      /* ---------- Editor table ---------- */
      .sn-table-wrap {
        border: 1px solid #e3e3e3;
        border-radius: 12px;
        overflow-x: auto;
        background: #fff;
      }
      .sn-table {
        width: 100%;
        min-width: 520px;
        border-collapse: separate;
        border-spacing: 0;
      }
      .sn-table thead th {
        background: #f7f7f7;
        padding: 8px 6px;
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

      .sn-head-cell {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .sn-head-cell > s-text-field { flex: 1; min-width: 90px; }
      .sn-icon-space { width: 32px; flex-shrink: 0; }

      .sn-handle { opacity: 0.35; transition: opacity 150ms ease; }
      .sn-table tbody tr:hover .sn-handle,
      .sn-handle:focus-visible { opacity: 1; }
      .sn-handle:focus-visible { outline: 2px solid #005bd3; }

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

      /* ---------- Live preview ---------- */
      .sn-preview {
        max-width: 560px;
        margin: 0 auto;
        padding: 24px;
        border-radius: 16px;
        background: #fff;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04);
      }
      .sn-preview-title { font-size: 20px; font-weight: 600; margin-bottom: 16px; }
      .sn-preview-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;
        font-size: 13px;
        color: #616161;
      }
      .sn-pill {
        display: inline-flex;
        border: 1px solid #1c1c1a;
        border-radius: 999px;
        overflow: hidden;
      }
      .sn-pill button {
        border: none;
        background: transparent;
        padding: 6px 14px;
        font-size: 13px;
        cursor: pointer;
        color: #1c1c1a;
        transition: background 150ms ease, color 150ms ease;
      }
      .sn-pill button.is-active { background: #1c1c1a; color: #fff; }
      .sn-preview-scroll { overflow-x: auto; }
      .sn-preview-table { width: 100%; border-collapse: collapse; font-size: 14px; }
      .sn-preview-table th {
        background: #1c1c1a;
        color: #fff;
        font-weight: 500;
        padding: 10px 12px;
        text-align: center;
      }
      .sn-preview-table th:first-child { border-radius: 8px 0 0 8px; }
      .sn-preview-table th:last-child { border-radius: 0 8px 8px 0; }
      .sn-preview-table td {
        padding: 10px 12px;
        text-align: center;
        border-bottom: 1px solid #eee;
      }
      .sn-preview-table tbody tr:nth-child(even) td { background: #f7f7f5; }
      .sn-preview-note { margin: 16px 0 0; font-size: 13px; color: #616161; }

      @media (prefers-reduced-motion: reduce) {
        .sn-table tbody tr, .sn-handle, .sn-pill button { transition: none; }
      }
    `}</style>
  );
}
