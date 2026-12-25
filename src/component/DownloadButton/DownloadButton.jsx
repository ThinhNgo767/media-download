import React, { memo } from "react";
import "./DownloadButton.css";

const SIZE = 100;
const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function DownloadButton({
  progress = 0,
  downloading = false,
  completed = false,
  onClick,
}) {
  const value = Math.min(100, Math.max(0, progress));

  const active = downloading || completed;

  return (
    <button
      className={`download-btn ${completed ? "completed" : ""}`}
      onClick={completed ? undefined : onClick}
      disabled={completed}
      aria-label={active ? `Download ${Math.round(value)}%` : "Download"}
    >
      <svg viewBox="0 0 100 100" className="download-svg">
        {active && (
          <>
            <circle className="progress-track" cx="50" cy="50" r={RADIUS} />

            <circle
              className="progress-ring"
              cx="50"
              cy="50"
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - value / 100)}
            />
          </>
        )}

        {!active ? (
          <g className="download-icon">
            <path d="M50 30v30m-12-12 12 12 12-12M32 68v5h36v-5" />
          </g>
        ) : (
          <>
            <text className="progress-text" x="50" y="47">
              {Math.round(value)}%
            </text>

            <text className="progress-label" x="50" y="62">
              {completed ? "Completed" : "Downloading.."}
            </text>
          </>
        )}
      </svg>
    </button>
  );
}

export default memo(DownloadButton);
