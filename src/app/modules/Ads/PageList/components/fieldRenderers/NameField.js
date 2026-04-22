import React from "react";
import { useIntl } from "react-intl";

const NameField = ({ formData, onChange }) => {
  const { formatMessage } = useIntl();

  return (
    <div className="form-group">
      <input
        type="text"
        className="form-control"
        value={formData.name || ""}
        minLength={1}
        maxLength={500}
        onChange={(e) => {
          const value = e.target.value;
          if (value.length <= 500) {
            onChange("name", value);
          }
        }}
        placeholder={formatMessage({ defaultMessage: "Nhập tên chiến dịch" })}
      />
    </div>
  );
};

export default NameField;

