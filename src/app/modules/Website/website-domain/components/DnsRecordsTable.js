import React from "react";

export const DnsRecordsTable = ({ records = [], onCopy }) => {
  return (
    <div
      style={{
        border: "1px solid #E5E7EB",
        borderRadius: 8,
        overflow: "hidden",
        background: "#fff",
      }}
    >
      <div
        className="d-flex"
        style={{
          background: "#F3F4F6",
          padding: "10px 16px",
          fontSize: 13,
          fontWeight: 600,
          color: "#374151",
        }}
      >
        <div style={{ width: 90 }}>Loại</div>
        <div style={{ width: 160 }}>Host</div>
        <div style={{ flex: 1 }}>Giá trị đích</div>
      </div>

      {records.map((r, idx) => (
        <div
          key={`${r.type}-${r.host}-${idx}`}
          className="d-flex align-items-center"
          style={{
            padding: "12px 16px",
            borderTop: idx === 0 ? "none" : "1px solid #F3F4F6",
          }}
        >
          <div style={{ width: 90, fontSize: 14, color: "#111827" }}>
            {r.type}
          </div>
          <div style={{ width: 160, fontSize: 14, color: "#111827" }}>
            {r.host}
          </div>
          <div className="d-flex align-items-center" style={{ flex: 1 }}>
            <span
              style={{
                background: "#F3F4F6",
                borderRadius: 6,
                padding: "6px 10px",
                fontSize: 14,
                fontWeight: 600,
                color: "#111827",
              }}
            >
              {r.value}
            </span>

            <button
              type="button"
              className="btn btn-link px-2"
              onClick={() => onCopy?.(r.value)}
              style={{ color: "#111827" }}
              title="Copy"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M13.333 5.33594H6.66634C5.92996 5.33594 5.33301 5.93289 5.33301 6.66927V13.3359C5.33301 14.0723 5.92996 14.6693 6.66634 14.6693H13.333C14.0694 14.6693 14.6663 14.0723 14.6663 13.3359V6.66927C14.6663 5.93289 14.0694 5.33594 13.333 5.33594Z"
                  stroke="#072835"
                  stroke-width="1.33333"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M2.66634 10.6693C1.93301 10.6693 1.33301 10.0693 1.33301 9.33594V2.66927C1.33301 1.93594 1.93301 1.33594 2.66634 1.33594H9.33301C10.0663 1.33594 10.6663 1.93594 10.6663 2.66927"
                  stroke="#072835"
                  stroke-width="1.33333"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
