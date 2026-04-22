import React from "react";

export const DomainConnectionForm = ({
  value,
  onChange,
  onSubmit,
  isSubmitting = false,
}) => {
  return (
    <div style={{ maxWidth: 360 }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
        Tên miền của bạn
      </div>
      <input
        className="form-control mt-2"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder="mybrand.com"
        style={{ background: "#fff" }}
      />
      <div className="mt-2" style={{ fontSize: 12, color: "#6B7280" }}>
        Ví dụ: myshop, blogcuatoi.vn
      </div>

      <button
        type="button"
        className="btn btn-primary w-100 mt-3"
        onClick={onSubmit}
        disabled={isSubmitting}
        style={{ height: 40 }}
      >
        Kiểm tra kết nối
      </button>
    </div>
  );
};

