import React from "react";

export const DomainCheckStatus = () => {
  return (
    <div
      className="d-flex"
      style={{
        marginTop: 12,
        border: "1px solid #BFDBFE",
        background: "#EFF6FF",
        borderRadius: 8,
        padding: "12px 14px",
        color: "#1D4ED8",
        alignItems: "flex-start",
        gap: 10,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        fill="currentColor"
        viewBox="0 0 16 16"
        style={{ marginTop: 2 }}
      >
        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
      </svg>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          Hệ thống đang kiểm tra bản ghi DNS của bạn.
        </div>
        <div style={{ fontSize: 12, color: "#1E40AF", marginTop: 2 }}>
          Quá trình này có thể mất vài phút. Bạn có thể quay lại sau hoặc làm mới
          trang.
        </div>
      </div>
    </div>
  );
};

