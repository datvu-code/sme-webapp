import React from "react";
import { useIntl } from "react-intl";
import Select from "react-select";
import NumberFormat from "react-number-format";
import { calculateBudgetIncreasePreview, calculatePreview } from "../../PageList/utils/previewCalculators";
import { createOnChangeHandler, createOnBlurHandler } from "../utils/BulkEditCell.utils";
import { BUDGET_MIN, BUDGET_MAX } from "../../constants";

const DropdownIndicator = (props) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px' }}>
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6c757d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </div>
);

export const BudgetCell = ({ campaign, formData, onChange, error, onValidate }) => {
  const { formatMessage } = useIntl();

  if (formData.adjustmentType === "fixed") {
    return (
      <div>
        <div className="input-group">
          <NumberFormat
            className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
            value={formData.fixedBudget || ""}
            thousandSeparator={true}
            decimalScale={0}
            allowNegative={false}
            onValueChange={(values) => {
              const { floatValue } = values;
              onChange("fixedBudget", floatValue !== undefined ? floatValue : "");
            }}
            onBlur={(e) => {
              const handler = createOnBlurHandler(onChange, "fixedBudget", {
                min: BUDGET_MIN,
                max: BUDGET_MAX,
                allowEmpty: true,
                onValidate: onValidate ? (error) => onValidate(error) : null,
              });
              handler(e);
            }}
          />
          <div className="input-group-append">
            <span className="input-group-text">VNĐ</span>
          </div>
        </div>
        {error && <small className="text-danger">{error}</small>}
      </div>
    );
  }

  const adjustDirectionOptions = [
    { value: "increase", label: formatMessage({ defaultMessage: "Tăng" }) },
    { value: "decrease", label: formatMessage({ defaultMessage: "Giảm" }) },
  ];

  const adjustUnitOptions = [
    { value: "%", label: "%" },
    { value: "đ", label: "đ" },
  ];

  return (
    <div>
      <div className="d-flex" style={{ gap: "8px" }}>
        <div style={{ flex: "0 0 35%" }}>
          <Select
            value={adjustDirectionOptions.find(opt => opt.value === (formData.adjustDirection || "increase"))}
            onChange={(selected) => onChange("adjustDirection", selected?.value || "increase")}
            options={adjustDirectionOptions}
            components={{ DropdownIndicator }}
            styles={{
              control: (base) => ({
                ...base,
                minHeight: 38,
                borderColor: error ? '#dc3545' : '#e4e6ef',
              }),
            }}
            isSearchable={false}
          />
        </div>
        <div style={{ flex: "1" }}>
          {formData.adjustUnit === "đ" ? (
            <NumberFormat
              className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
              value={formData.adjustValue || ""}
              thousandSeparator={true}
              decimalScale={0}
              allowNegative={false}
              onValueChange={(values) => {
                const { floatValue } = values;
                onChange("adjustValue", floatValue !== undefined ? floatValue : "");
              }}
              onBlur={(e) => {
                const handler = createOnBlurHandler(onChange, "adjustValue", {
                  min: 1,
                  max: 100,
                  allowEmpty: true,
                  unitBasedValidation: (unit) => ({
                    min: unit === "%" ? 1 : BUDGET_MIN,
                    max: unit === "%" ? 100 : BUDGET_MAX,
                  }),
                  currentUnit: formData.adjustUnit,
                  onValidate: onValidate ? (error) => onValidate(error) : null,
                });
                handler(e);
              }}
              placeholder="Nhập số tiền"
            />
          ) : (
            <input
              type="number"
              className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
              value={formData.adjustValue || ""}
              onChange={createOnChangeHandler(onChange, "adjustValue")}
              onBlur={createOnBlurHandler(onChange, "adjustValue", {
                min: 1,
                max: 100,
                allowEmpty: true,
                unitBasedValidation: (unit) => ({
                  min: unit === "%" ? 1 : BUDGET_MIN,
                  max: unit === "%" ? 100 : BUDGET_MAX,
                }),
                currentUnit: formData.adjustUnit,
                onValidate: onValidate ? (error) => onValidate(error) : null,
              })}
              min={1}
              max={100}
              placeholder="1-100"
            />
          )}
        </div>
        <div style={{ flex: "0 0 30%" }}>
          <Select
            value={adjustUnitOptions.find(opt => opt.value === (formData.adjustUnit || "%"))}
            onChange={(selected) => {
              onChange("adjustUnit", selected?.value || "%");
              onChange("adjustValue", ""); // Clear value khi đổi unit
            }}
            options={adjustUnitOptions}
            components={{ DropdownIndicator }}
            styles={{
              control: (base) => ({
                ...base,
                minHeight: 38,
                borderColor: '#e4e6ef',
              }),
            }}
            isSearchable={false}
          />
        </div>
      </div>
      {error && <small className="text-danger">{error}</small>}
    </div>
  );
};

/**
 * ROI Cell - Compact version cho table
 */
export const ROICell = ({ campaign, formData, onChange, error, onValidate }) => {
  const { formatMessage } = useIntl();

  if (formData.adjustmentType === "fixed") {
    return (
      <div>
        <input
          type="number"
          className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
          value={formData.fixedRoi ?? ""}
          onChange={createOnChangeHandler(onChange, "fixedRoi", true)}
          onBlur={createOnBlurHandler(onChange, "fixedRoi", {
            min: 0.1,
            max: 20,
            allowEmpty: true,
            roundToDecimal: 1,
            onValidate: onValidate ? (error) => onValidate(error) : null,
          })}
          min={0.1}
          max={20}
        />
        {error && <small className="text-danger">{error}</small>}
      </div>
    );
  }

  const adjustDirectionOptions = [
    { value: "increase", label: formatMessage({ defaultMessage: "Tăng" }) },
    { value: "decrease", label: formatMessage({ defaultMessage: "Giảm" }) },
  ];

  const adjustUnitOptions = [
    { value: "%", label: "%" },
    { value: "ROI", label: "ROI" },
  ];

  return (
    <div>
      <div className="d-flex" style={{ gap: "8px" }}>
        <div style={{ flex: "0 0 35%" }}>
          <Select
            value={adjustDirectionOptions.find(opt => opt.value === (formData.adjustDirection || "increase"))}
            onChange={(selected) => onChange("adjustDirection", selected?.value || "increase")}
            options={adjustDirectionOptions}
            components={{ DropdownIndicator }}
            styles={{
              control: (base) => ({
                ...base,
                minHeight: 38,
                borderColor: error ? '#dc3545' : '#e4e6ef',
              }),
            }}
            isSearchable={false}
          />
        </div>
        <div style={{ flex: "1" }}>
          <input
            type="number"
            className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
            value={formData.adjustValue ?? ""}
            onChange={createOnChangeHandler(onChange, "adjustValue", formData.adjustUnit === "ROI")}
            onBlur={createOnBlurHandler(onChange, "adjustValue", {
              min: 1,
              max: 100,
              allowEmpty: true,
              unitBasedValidation: (unit) => ({
                min: unit === "%" ? 1 : 0.1,
                max: unit === "%" ? 100 : 20,
              }),
              currentUnit: formData.adjustUnit,
              onValidate: onValidate ? (error) => onValidate(error) : null,
            })}
            min={formData.adjustUnit === "%" ? 1 : 0}
            max={formData.adjustUnit === "%" ? 100 : 20}
            step={formData.adjustUnit === "%" ? 1 : 0.1}
            placeholder={formData.adjustUnit === "%" ? "1-100" : "0.1-20"}
          />
        </div>
        <div style={{ flex: "0 0 30%" }}>
          <Select
            value={adjustUnitOptions.find(opt => opt.value === (formData.adjustUnit || "%"))}
            onChange={(selected) => {
              onChange("adjustUnit", selected?.value || "%");
              onChange("adjustValue", "");
            }}
            options={adjustUnitOptions}
            components={{ DropdownIndicator }}
            styles={{
              control: (base) => ({
                ...base,
                minHeight: 38,
                borderColor: '#e4e6ef',
              }),
            }}
            isSearchable={false}
          />
        </div>
      </div>
      {error && <small className="text-danger">{error}</small>}
    </div>
  );
};

/**
 * Name Cell - Compact version cho table
 */
export const NameCell = ({ campaign, formData, onChange, error }) => {
  const { formatMessage } = useIntl();
  
  return (
    <div>
      <input
        type="text"
        className={`form-control ${error ? "is-invalid" : ""}`}
        value={formData.name || ""}
        onChange={(e) => onChange("name", e.target.value)}
        placeholder={formatMessage({ defaultMessage: "Nhập tên chiến dịch" })}
        maxLength={500}
      />
      {error && <small className="text-danger">{error}</small>}
    </div>
  );
};

/**
 * Promotion Date Cell - Compact version cho table
 */
export const PromotionDateCell = ({ campaign, formData, onChange, error, campaignsData, campaignId }) => {
  const { formatMessage } = useIntl();

  const reduceRoiOptions = [
    { value: "10%", label: "10%" },
    { value: "20%", label: "20%" },
    { value: "30%", label: "30%" },
  ];

  // Tính ngân sách hiện tại từ campaignsData (đã chỉnh sửa) thay vì ngân sách base
  const budgetFormData = campaignsData?.[campaignId]?.budget;
  const currentBudget = budgetFormData 
    ? (calculatePreview("budget", budgetFormData, campaign)?.resultValue || campaign?.budget || 0)
    : (campaign?.budget || 0);
  
  const campaignWithCurrentBudget = { ...campaign, budget: currentBudget };

  const preview = calculateBudgetIncreasePreview("promotion_date", formData, campaignWithCurrentBudget);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="switch" style={{ transform: "scale(0.75)", transformOrigin: "left" }}>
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
        <div>
          <div className="mb-2">
            <label style={{ fontSize: "12px" }}>{formatMessage({ defaultMessage: "Giảm ROI mục tiêu" })}</label>
            <Select
              value={reduceRoiOptions.find(opt => opt.value === (formData.reduceRoi || "10%"))}
              onChange={(selected) => onChange("reduceRoi", selected?.value || "10%")}
              options={reduceRoiOptions}
              components={{ DropdownIndicator }}
              styles={{
                control: (base) => ({
                  ...base,
                  minHeight: 38,
                  borderColor: '#e4e6ef',
                }),
              }}
              isSearchable={false}
            />
          </div>

          <div className="row mb-2" style={{ margin: 0 }}>
            <div className="col-6" style={{ padding: "0 4px" }}>
              <label style={{ fontSize: "12px" }}>{formatMessage({ defaultMessage: "Tăng ngân sách" })}</label>
              <div className="input-group">
                <input
                  type="number"
                  className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
                  value={formData.increaseBudget || ""}
                  onChange={createOnChangeHandler(onChange, "increaseBudget")}
                  onBlur={createOnBlurHandler(onChange, "increaseBudget", {
                    min: 50,
                    max: 300,
                    allowEmpty: false,
                    emptyValue: 50,
                  })}
                  min={50}
                  max={300}
                />
                <div className="input-group-append">
                  <span className="input-group-text">%</span>
                </div>
              </div>
              <small className="text-muted" style={{ fontSize: "11px" }}>
                {formatMessage({ defaultMessage: "Nhập một số từ 50 đến 300" })}
              </small>
            </div>
            <div className="col-6" style={{ padding: "0 4px" }}>
              <label style={{ fontSize: "12px" }}>{formatMessage({ defaultMessage: "Giới hạn tăng" })}</label>
              <div className="input-group">
                <button
                  type="button"
                  className="btn btn-light btn-sm"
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
                  className={`form-control text-center no-spinner ${error ? "is-invalid" : ""}`}
                  value={formData.increaseLimit || ""}
                  onChange={createOnChangeHandler(onChange, "increaseLimit")}
                  onBlur={createOnBlurHandler(onChange, "increaseLimit", {
                    min: 1,
                    max: 10,
                    allowEmpty: false,
                    emptyValue: 1,
                  })}
                  min={1}
                  max={10}
                />
                <button
                  type="button"
                  className="btn btn-light btn-sm"
                  onClick={() => {
                    if (formData.increaseLimit < 10) {
                      onChange("increaseLimit", formData.increaseLimit + 1);
                    }
                  }}
                >
                  +
                </button>
              </div>
              <small className="text-muted" style={{ fontSize: "11px" }}>
                {formatMessage({ defaultMessage: "Nhập một số từ 1 đến 10" })}
              </small>
            </div>
          </div>

          {preview && (
            <div className="mt-2 p-2 bg-light rounded" style={{ fontSize: "11px" }}>
              <p className="mb-0 text-dark">{preview.text}</p>
            </div>
          )}

          {error && <small className="text-danger">{error}</small>}
        </div>
      )}
    </div>
  );
};

/**
 * Auto Increase Budget Cell - Compact version cho table
 */
export const AutoIncreaseBudgetCell = ({ campaign, formData, onChange, error, campaignsData, campaignId }) => {
  const { formatMessage } = useIntl();

  // Tính ngân sách hiện tại từ campaignsData (đã chỉnh sửa) thay vì ngân sách base
  const budgetFormData = campaignsData?.[campaignId]?.budget;
  const currentBudget = budgetFormData 
    ? (calculatePreview("budget", budgetFormData, campaign)?.resultValue || campaign?.budget || 0)
    : (campaign?.budget || 0);
  
  const campaignWithCurrentBudget = { ...campaign, budget: currentBudget };

  const preview = calculateBudgetIncreasePreview("auto_increase_budget", formData, campaignWithCurrentBudget);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="switch" style={{ transform: "scale(0.75)", transformOrigin: "left" }}>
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
        <div>
          <div className="row mb-2" style={{ margin: 0 }}>
            <div className="col-6" style={{ padding: "0 4px" }}>
              <label style={{ fontSize: "12px" }}>{formatMessage({ defaultMessage: "Tăng ngân sách" })}</label>
              <div className="input-group">
                <input
                  type="number"
                  className={`form-control no-spinner ${error ? "is-invalid" : ""}`}
                  value={formData.increaseBudget || ""}
                  onChange={createOnChangeHandler(onChange, "increaseBudget")}
                  onBlur={createOnBlurHandler(onChange, "increaseBudget", {
                    min: 50,
                    max: 300,
                    allowEmpty: false,
                    emptyValue: 50,
                  })}
                  min={50}
                  max={300}
                />
                <div className="input-group-append">
                  <span className="input-group-text">%</span>
                </div>
              </div>
              <small className="text-muted" style={{ fontSize: "11px" }}>
                {formatMessage({ defaultMessage: "Nhập một số từ 50 đến 300" })}
              </small>
            </div>
            <div className="col-6" style={{ padding: "0 4px" }}>
              <label style={{ fontSize: "12px" }}>{formatMessage({ defaultMessage: "Giới hạn tăng" })}</label>
              <div className="input-group">
                <button
                  type="button"
                  className="btn btn-light btn-sm"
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
                  className={`form-control text-center no-spinner ${error ? "is-invalid" : ""}`}
                  value={formData.increaseLimit || ""}
                  onChange={createOnChangeHandler(onChange, "increaseLimit")}
                  onBlur={createOnBlurHandler(onChange, "increaseLimit", {
                    min: 1,
                    max: 10,
                    allowEmpty: false,
                    emptyValue: 1,
                  })}
                  min={1}
                  max={10}
                />
                <button
                  type="button"
                  className="btn btn-light btn-sm"
                  onClick={() => {
                    if (formData.increaseLimit < 10) {
                      onChange("increaseLimit", formData.increaseLimit + 1);
                    }
                  }}
                >
                  +
                </button>
              </div>
              <small className="text-muted" style={{ fontSize: "11px" }}>
                {formatMessage({ defaultMessage: "Nhập một số từ 1 đến 10" })}
              </small>
            </div>
          </div>

          {preview && (
            <div className="mt-2 p-2 bg-light rounded" style={{ fontSize: "11px" }}>
              <p className="mb-0 text-dark">{preview.text}</p>
            </div>
          )}

          {error && <small className="text-danger">{error}</small>}
        </div>
      )}
    </div>
  );
};

