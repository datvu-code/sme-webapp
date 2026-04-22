import React from "react";
import { useIntl } from "react-intl";

const AutoIncreaseBudgetField = ({ formData, onChange }) => {
  const { formatMessage } = useIntl();

  return (
    <div>
      <div className="form-group d-flex align-items-center justify-content-between">
        <label className="font-weight-bold mb-0">
          {formatMessage({ defaultMessage: "Điều chỉnh tự động tăng ngân sách" })}
        </label>
        <span className="switch" style={{ transform: "scale(0.75)", transformOrigin: "right" }}>
          <label style={{ marginBottom: 0 }}>
            <input
              type="checkbox"
              checked={formData.enabled || false}
              onChange={(e) => onChange("enabled", e.target.checked)}
            />
            <span></span>
          </label>
        </span>
      </div>

      {formData.enabled && (
        <div className="mt-3">
          <div className="form-group row">
            <div className="col-6">
              <label>{formatMessage({ defaultMessage: "Tăng ngân sách" })}</label>
              <div className="input-group">
                <input
                  type="number"
                  className="form-control no-spinner"
                  value={formData.increaseBudget || ""}
                  onChange={(e) => {
                    // Cho phép nhập tự do trong quá trình gõ
                    const val = e.target.value;
                    if (val === "" || val === null || val === undefined) {
                      onChange("increaseBudget", "");
                    } else {
                      const numVal = Number(val);
                      if (!isNaN(numVal)) {
                        onChange("increaseBudget", numVal);
                      }
                    }
                  }}
                  onBlur={(e) => {
                    // Validate khi blur và reset về giá trị hợp lệ
                    const inputVal = e.target.value;
                    if (inputVal === "" || inputVal === null || inputVal === undefined) {
                      onChange("increaseBudget", 50);
                      return;
                    }
                    const val = Number(inputVal);
                    if (isNaN(val) || val < 50) {
                      onChange("increaseBudget", 50);
                    } else if (val > 300) {
                      onChange("increaseBudget", 300);
                    } else {
                      onChange("increaseBudget", val);
                    }
                  }}
                  min={50}
                  max={300}
                />
                <div className="input-group-append">
                  <span className="input-group-text">%</span>
                </div>
              </div>
              <small className="text-muted">
                {formatMessage({ defaultMessage: "Nhập một số từ 50 đến 300" })}
              </small>
            </div>
            <div className="col-6">
              <label>{formatMessage({ defaultMessage: "Giới hạn tăng" })}</label>
              <div className="input-group">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => {
                    if (formData.increaseLimit > 1) {
                      onChange("increaseLimit", formData.increaseLimit - 1);
                    }
                  }}
                >
                  -
                </button>
                <input
                  type="number"
                  className="form-control text-center no-spinner"
                  value={formData.increaseLimit || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "" || val === null || val === undefined) {
                      onChange("increaseLimit", "");
                    } else {
                      const numVal = Number(val);
                      if (!isNaN(numVal)) {
                        onChange("increaseLimit", numVal);
                      }
                    }
                  }}
                  onBlur={(e) => {
                    const inputVal = e.target.value;
                    if (inputVal === "" || inputVal === null || inputVal === undefined) {
                      onChange("increaseLimit", 1);
                      return;
                    }
                    const val = Number(inputVal);
                    if (isNaN(val) || val < 1) {
                      onChange("increaseLimit", 1);
                    } else if (val > 10) {
                      onChange("increaseLimit", 10);
                    } else {
                      onChange("increaseLimit", val);
                    }
                  }}
                  min={1}
                  max={10}
                />
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => {
                    if (formData.increaseLimit < 10) {
                      onChange("increaseLimit", formData.increaseLimit + 1);
                    }
                  }}
                >
                  +
                </button>
              </div>
              <small className="text-muted">
                {formatMessage({ defaultMessage: "Nhập một số từ 1 đến 10" })}
              </small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutoIncreaseBudgetField;

