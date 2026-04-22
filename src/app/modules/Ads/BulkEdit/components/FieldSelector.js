import React from "react";
import { useIntl } from "react-intl";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import { BULK_EDIT_FIELDS } from "../../constants";

const FieldSelector = ({ selectedFields, onToggle, selectedFieldsCount }) => {
  const { formatMessage } = useIntl();

  const fields = [
    { key: BULK_EDIT_FIELDS.BUDGET, label: formatMessage({ defaultMessage: "Ngân sách hằng ngày" }) },
    { key: BULK_EDIT_FIELDS.TARGET_ROI, label: formatMessage({ defaultMessage: "ROI mục tiêu" }) },
    { key: BULK_EDIT_FIELDS.PROMOTION_DATE, label: formatMessage({ defaultMessage: "Ngày khuyến mãi" }) },
    { key: BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, label: formatMessage({ defaultMessage: "Tự động tăng ngân sách" }) },
  ];

  return (
    <div>
      <p className="text-muted mb-2">
        {formatMessage({ defaultMessage: "Vui lòng chỉ tích chọn những phần bạn muốn thay đổi." })}
      </p>
      <div className="d-flex align-items-center mb-4" style={{ gap: "24px", flexWrap: "wrap" }}>
        {fields.map((field) => {
          const isSelected = selectedFields[field.key] || false;
          const isDisabled = isSelected && selectedFieldsCount === 1;
          
          return (
            <Checkbox
              key={field.key}
              size="checkbox-md"
              isSelected={isSelected}
              onChange={() => onToggle(field.key)}
              title={field.label}
              disabled={isDisabled}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FieldSelector;

