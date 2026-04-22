import React from "react";
import { useIntl } from "react-intl";
import Select from "react-select";
import { createOnChangeHandler, createOnBlurHandler } from "../../../BulkEdit/utils/BulkEditCell.utils";
import { ROI_MIN, ROI_MAX } from "../../../constants";

const ROIField = ({ formData, onChange, showMinMax = false, error, onValidate }) => {
  const { formatMessage } = useIntl();
  
  const errorObj = typeof error === 'string' ? { fixedRoi: error, adjustValue: error } : (error || {});

  const adjustDirectionOptions = [
    { value: "increase", label: formatMessage({ defaultMessage: "Tăng" }) },
    { value: "decrease", label: formatMessage({ defaultMessage: "Giảm" }) },
  ];

  const adjustUnitOptions = [
    { value: "%", label: "%" },
    { value: "ROI", label: "ROI" },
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
              name="roi_type"
              checked={formData.adjustmentType === "fixed"}
              onChange={() => {
                onChange("adjustmentType", "fixed");
                if (onValidate) onValidate("fixedRoi", null);
              }}
            />
            <span className="mr-2"></span>
            {formatMessage({ defaultMessage: "Cố định" })}
          </label>
          <label className="radio">
            <input
              type="radio"
              name="roi_type"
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
          <div className="input-group">
            <input
              type="number"
              className={`form-control no-spinner ${errorObj.fixedRoi ? "is-invalid" : ""}`}
              value={formData.fixedRoi ?? ""}
              onChange={createOnChangeHandler(onChange, "fixedRoi", true)}
              onBlur={createOnBlurHandler(onChange, "fixedRoi", {
                min: ROI_MIN,
                max: ROI_MAX,
                allowEmpty: true,
                roundToDecimal: 1,
                onValidate: onValidate ? (error) => onValidate("fixedRoi", error) : null,
              })}
              min={ROI_MIN}
              max={ROI_MAX}
              step={0.1}
            />
          </div>
          {errorObj.fixedRoi && <small className="text-danger">{errorObj.fixedRoi}</small>}
        </div>
      ) : (
        <div>
          <div className="form-group d-flex">
            <div style={{ flex: "0 0 30%", minWidth: 0 }} className="pr-2">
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
              <input
                type="number"
                className={`form-control no-spinner ${errorObj.adjustValue ? "is-invalid" : ""}`}
                value={formData.adjustValue ?? ""}
                onChange={createOnChangeHandler(onChange, "adjustValue", formData.adjustUnit === "ROI")}
                onBlur={createOnBlurHandler(onChange, "adjustValue", {
                  min: 1,
                  max: 100,
                  allowEmpty: true,
                  unitBasedValidation: (unit) => ({
                    min: unit === "%" ? 1 : ROI_MIN,
                    max: unit === "%" ? 100 : ROI_MAX,
                  }),
                  currentUnit: formData.adjustUnit,
                  onValidate: onValidate ? (error) => onValidate("adjustValue", error) : null,
                })}
                min={formData.adjustUnit === "%" ? 1 : 0}
                max={formData.adjustUnit === "%" ? 100 : ROI_MAX}
                step={formData.adjustUnit === "%" ? 1 : 0.1}
                placeholder={
                  formData.adjustUnit === "%"
                    ? formatMessage({ defaultMessage: "1 - 100" })
                    : formatMessage({ defaultMessage: "0.1 - 20" })
                }
              />
              {formData.adjustUnit === "%" ? (
                <small className="text-muted">
                  {formatMessage({ defaultMessage: "Nhập một số từ 1 đến 100" })}
                </small>
              ) : (
                <small className="text-muted">
                  {formatMessage({ defaultMessage: "Nhập một số từ 0.1 đến 20" })}
                </small>
              )}
              {errorObj.adjustValue && <small className="text-danger d-block">{errorObj.adjustValue}</small>}
            </div>
            <div style={{ flex: "0 0 25%", minWidth: 0 }} className="pl-2">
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
                  <label>{formatMessage({ defaultMessage: "ROI mục tiêu tối đa" })}</label>
                  <input
                    type="number"
                    className={`form-control no-spinner ${errorObj.maxRoi ? "is-invalid" : ""}`}
                    value={formData.maxRoi ?? ""}
                    onChange={createOnChangeHandler(onChange, "maxRoi", true)}
                    onBlur={createOnBlurHandler(onChange, "maxRoi", {
                      min: ROI_MIN,
                      max: ROI_MAX,
                      allowEmpty: true,
                      roundToDecimal: 1,
                      onValidate: onValidate ? (error) => onValidate("maxRoi", error) : null,
                    })}
                    min={0}
                    max={ROI_MAX}
                    placeholder={formatMessage({ defaultMessage: "Không bắt buộc" })}
                  />
                  {errorObj.maxRoi && <small className="text-danger">{errorObj.maxRoi}</small>}
                </div>
              )}
              
              {formData.adjustDirection === "decrease" && (
                <div>
                  <label>{formatMessage({ defaultMessage: "ROI mục tiêu tối thiểu" })}</label>
                  <input
                    type="number"
                    className={`form-control no-spinner ${errorObj.minRoi ? "is-invalid" : ""}`}
                    value={formData.minRoi ?? ""}
                    onChange={createOnChangeHandler(onChange, "minRoi", true)}
                    onBlur={createOnBlurHandler(onChange, "minRoi", {
                      min: ROI_MIN,
                      max: ROI_MAX,
                      allowEmpty: true,
                      roundToDecimal: 1,
                      onValidate: onValidate ? (error) => onValidate("minRoi", error) : null,
                    })}
                    min={0}
                    max={ROI_MAX}
                    placeholder={formatMessage({ defaultMessage: "Không bắt buộc" })}
                  />
                  {errorObj.minRoi && <small className="text-danger">{errorObj.minRoi}</small>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ROIField;

