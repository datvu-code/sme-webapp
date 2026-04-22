import React from "react";

// Info icon same style as UI (blue circle with white "i")
const InfoIcon = ({ className }) => {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="8" cy="8" r="7" fill="#3B87F6" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 5.208a.846.846 0 100-1.693.846.846 0 000 1.693zm.5 1.004v-.004h-2v1h1.118v4h-1v1h3v-1h-1V6.212H8.5z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

export { InfoIcon };
