import React from "react";

const TickIcon = ({ className }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <path
        fill="#009995"
        fill-rule="evenodd"
        d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m3.78-11.152-.776-.488a.46.46 0 0 0-.632.149l-3.343 5.35-1.854-2.117a.46.46 0 0 0-.645-.047l-.696.607a.46.46 0 0 0-.042.649L6.46 12c.191.22.471.335.76.31a.91.91 0 0 0 .708-.433l4-6.393a.466.466 0 0 0-.148-.637"
        clip-rule="evenodd"
      ></path>
    </svg>
  );
};

export { TickIcon };
