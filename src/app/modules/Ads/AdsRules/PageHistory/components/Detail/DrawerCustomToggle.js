import React, { useState } from "react";
import { useAccordionToggle } from "react-bootstrap";

const CustomToggle = ({ eventKey, title }) => {
  const [open, setOpen] = useState(false);

  const onClick = useAccordionToggle(eventKey, () =>
    setOpen((prev) => !prev)
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick();
      }}
      className="tw-flex tw-items-center tw-justify-between tw-cursor-pointer"
    >
      <span className="tw-font-bold fs-16">{title}</span>

      <i
        className={`fas fa-chevron-down text-muted tw-transform tw-transition-all tw-duration-200 ${
          open ? "tw-rotate-180" : ""
        }`}
      />
    </div>
  );
};

export { CustomToggle };

