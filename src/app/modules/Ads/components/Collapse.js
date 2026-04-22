import React, { useState } from "react";
import { Collapse as BsCollapse } from "react-bootstrap";

const Collapse = ({ header, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <>
      <style>{`
        .collapseWrapper {
          width: 100%;
          border-radius: 8px;
          background-color: #f5f5f5;
        }

        .collapseHeader {
          padding: 12px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          position: relative;
        }

        .collapseHeaderLeft {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-right: 8px;
        }

        .collapseArrow {
          transition: transform 0.3s;
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
        }

        .collapseArrow.open {
          transform: translateY(-50%) rotate(180deg);
        }

        .collapseContent {
            padding: 0 14px 12px 14px;
        }
      `}</style>

      <div className="collapseWrapper">
        <div
          className="collapseHeader"
          onClick={() => setOpen((prev) => !prev)}
        >
          <div className="collapseHeaderLeft">{header}</div>

          <i className={`fas fa-chevron-down collapseArrow ${open ? "open" : ""}`} style={{flex: 'initial', fontSize: '12px'}}></i>
        </div>

        <BsCollapse in={open}>
          <div className="collapseContent">{children}</div>
        </BsCollapse>
      </div>
    </>
  );
};

export { Collapse };
