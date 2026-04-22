import React from "react";
import { useIntl } from "react-intl";
import Select from "react-select";
import NumberFormat from "react-number-format";
import { createOnChangeHandler, createOnBlurHandler } from "../../../BulkEdit/utils/BulkEditCell.utils";
import { BUDGET_MIN, BUDGET_MAX } from "../../../constants";

const BudgetField = ({ formData, onChange, showMinMax = false, error, onValidate }) => {
  const { formatMessage } = useIntl();
  
  const errorObj = typeof error === 'string' ? { fixedBudget: error, adjustValue: error } : (error || {});

  const adjustDirectionOptions = [
    { value: "increase", label: formatMessage({ defaultMessage: "Tăng" }) },
    { value: "decrease", label: formatMessage({ defaultMessage: "Giảm" }) },
  ];

  const adjustUnitOptions = [
    { value: "%", label: "%" },
    { value: "VNĐ", label: "VNĐ" },
  ];

  const DropdownIndicator = (props) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px' }}>
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6c757d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );

  return (
    <div>
      <div className="form-group">
        <div className="d-flex align-items-center mt-2">
          <label className="radio mr-4">
            <input
              type="radio"
              name="budget_type"
              checked={formData.adjustmentType === "fixed"}
              onChange={() => {
                onChange("adjustmentType", "fixed");
                if (onValidate) onValidate("fixedBudget", null);
              }}
            />
            <span className="mr-2"></span>
            {formatMessage({ defaultMessage: "Cố định" })}
          </label>
          <label className="radio">
            <input
              type="radio"
              name="budget_type"
              checked={formData.adjustmentType === "adjust"}
              onChange={() => {
                onChange("adjustmentType", "adjust");
                if (onValidate) onValidate("adjustValue", null);
              }}
            />
            <span className="mr-2"></span>
            {formatMessage({ defaultMessage: "Điều chỉnh" })}
          </label>
        </div>
      </div>

      {formData.adjustmentType === "fixed" ? (
        <div className="form-group">
          <label>{formatMessage({ defaultMessage: "Ngân sách" })}</label>
          <div className="input-group">
            <NumberFormat
              className={`form-control no-spinner ${errorObj.fixedBudget ? "is-invalid" : ""}`}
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
                  allowEmpty: false,
                  onValidate: onValidate ? (error) => onValidate("fixedBudget", error) : null,
                });
                handler(e);
              }}
            />
            <div className="input-group-append">
              <span className="input-group-text">VNĐ</span>
            </div>
          </div>
          {errorObj.fixedBudget && <small className="text-danger">{errorObj.fixedBudget}</small>}
        </div>
      ) : (
        <div>
          <div className="form-group d-flex">
            <div style={{ flex: "0 0 30%", minWidth: 0 }} className="pl-2">
              <Select
                value={adjustDirectionOptions.find(opt => opt.value === (formData.adjustDirection || "increase"))}
                onChange={(selected) => onChange("adjustDirection", selected?.value || "increase")}
                options={adjustDirectionOptions}
                components={{ DropdownIndicator }}
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: 38,
                    borderColor: '#e4e6ef',
                  }),
                  indicatorsContainer: (base) => ({
                    ...base,
                  }),
                }}
                isSearchable={false}
              />
            </div>
            <div style={{ flex: "0 0 45%", minWidth: 0 }} className="px-2">
              {formData.adjustUnit === "VNĐ" ? (
                <NumberFormat
                  className={`form-control no-spinner ${errorObj.adjustValue ? "is-invalid" : ""}`}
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
                        min: 1,
                        max: unit === "%" ? 100 : BUDGET_MAX,
                      }),
                      currentUnit: formData.adjustUnit,
                      onValidate: onValidate ? (error) => onValidate("adjustValue", error) : null,
                    });
                    handler(e);
                  }}
                  placeholder={formatMessage({ defaultMessage: "Nhập số dương" })}
                />
              ) : (
                <input
                  type="number"
                  className={`form-control no-spinner ${errorObj.adjustValue ? "is-invalid" : ""}`}
                  value={formData.adjustValue || ""}
                  onChange={createOnChangeHandler(onChange, "adjustValue")}
                  onBlur={createOnBlurHandler(onChange, "adjustValue", {
                    min: 1,
                    max: 100,
                    allowEmpty: true,
                    unitBasedValidation: (unit) => ({
                      min: 1,
                      max: unit === "%" ? 100 : BUDGET_MAX,
                    }),
                    currentUnit: formData.adjustUnit,
                    onValidate: onValidate ? (error) => onValidate("adjustValue", error) : null,
                  })}
                  min={1}
                  max={100}
                  placeholder={formatMessage({ defaultMessage: "1 - 100" })}
                />
              )}
              {formData.adjustUnit === "%" ? (
                <small className="text-muted">
                  {formatMessage({ defaultMessage: "Nhập một số từ 1 đến 100" })}
                </small>
              ) : (
                ''
              )}
              {errorObj.adjustValue && <small className="text-danger d-block">{errorObj.adjustValue}</small>}
            </div>
            <div style={{ flex: "0 0 25%", minWidth: 0 }} className="px-2">
              <Select
                value={adjustUnitOptions.find(opt => opt.value === (formData.adjustUnit || "%"))}
                onChange={(selected) => onChange("adjustUnit", selected?.value || "%")}
                options={adjustUnitOptions}
                components={{ DropdownIndicator }}
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: 38,
                    borderColor: '#e4e6ef',
                  }),
                  indicatorsContainer: (base) => ({
                    ...base,
                  }),
                }}
                isSearchable={false}
              />
            </div>
          </div>
          
          {/* Phần Tối đa/Tối thiểu cho Bulk Action */}
          {showMinMax && (
            <div className="form-group mt-3">
              {formData.adjustDirection === "increase" && (
                <div>
                  <label>{formatMessage({ defaultMessage: "Ngân sách tối đa" })}</label>
                  <div className="input-group">
                    <NumberFormat
                      className={`form-control no-spinner ${errorObj.maxBudget ? "is-invalid" : ""}`}
                      value={formData.maxBudget || ""}
                      thousandSeparator={true}
                      decimalScale={0}
                      allowNegative={false}
                      onValueChange={(values) => {
                        const { floatValue } = values;
                        onChange("maxBudget", floatValue !== undefined ? floatValue : "");
                      }}
                      onBlur={(e) => {
                        const handler = createOnBlurHandler(onChange, "maxBudget", {
                          min: BUDGET_MIN,
                          max: BUDGET_MAX,
                          allowEmpty: true,
                          onValidate: onValidate ? (error) => onValidate("maxBudget", error) : null,
                        });
                        handler(e);
                      }}
                      placeholder={formatMessage({ defaultMessage: "Không bắt buộc" })}
                    />
                    <div className="input-group-append">
                      <span className="input-group-text">VNĐ</span>
                    </div>
                  </div>
                  {errorObj.maxBudget && <small className="text-danger">{errorObj.maxBudget}</small>}
                </div>
              )}
              
              {formData.adjustDirection === "decrease" && (
                <div>
                  <label>{formatMessage({ defaultMessage: "Ngân sách tối thiểu" })}</label>
                  <div className="input-group">
                    <NumberFormat
                      className={`form-control no-spinner ${errorObj.minBudget ? "is-invalid" : ""}`}
                      value={formData.minBudget || ""}
                      thousandSeparator={true}
                      decimalScale={0}
                      allowNegative={false}
                      onValueChange={(values) => {
                        const { floatValue } = values;
                        onChange("minBudget", floatValue !== undefined ? floatValue : "");
                      }}
                      onBlur={(e) => {
                        const handler = createOnBlurHandler(onChange, "minBudget", {
                          min: BUDGET_MIN,
                          max: BUDGET_MAX,
                          allowEmpty: true,
                          onValidate: onValidate ? (error) => onValidate("minBudget", error) : null,
                        });
                        handler(e);
                      }}
                      placeholder={formatMessage({ defaultMessage: "Không bắt buộc" })}
                    />
                    <div className="input-group-append">
                      <span className="input-group-text">VNĐ</span>
                    </div>
                  </div>
                  {errorObj.minBudget && <small className="text-danger">{errorObj.minBudget}</small>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BudgetField;

