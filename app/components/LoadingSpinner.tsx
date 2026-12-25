import PropTypes from "prop-types";
import type { FC } from "react";

type LoadingSpinnerProps = {
  pendingIntent: string;
};

const LoadingSpinner: FC<LoadingSpinnerProps> = ({ pendingIntent }) => {
  return (
    <>
      <style>{`
      @keyframes sizenest-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes sizenest-fade-in {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      .sizenest-overlay {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        background: rgba(255, 255, 255, 0.85);
        animation: sizenest-fade-in 200ms ease-out 150ms both;
      }
      .sizenest-spinner {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 3px solid #e3e3e3;
        border-top-color: #303030;
        animation: sizenest-spin 0.7s linear infinite;
        will-change: transform;
      }
      .sizenest-overlay-text {
        font-size: 14px;
        color: #303030;
      }
      @media (prefers-reduced-motion: reduce) {
        .sizenest-spinner { animation-duration: 1.5s; }
        .sizenest-overlay { animation: none; }
      }
    `}</style>

      <div className="sizenest-overlay" role="status" aria-live="polite">
        <div className="sizenest-spinner" aria-hidden="true" />
        <div className="sizenest-overlay-text">
          {pendingIntent === "delete"
            ? "Deleting size chart…"
            : pendingIntent === "duplicate"
              ? "Duplicating size chart…"
              : "Saving your size chart…"}
        </div>
      </div>
    </>
  );
};

LoadingSpinner.propTypes = {
  pendingIntent: PropTypes.string.isRequired,
};

export default LoadingSpinner;
