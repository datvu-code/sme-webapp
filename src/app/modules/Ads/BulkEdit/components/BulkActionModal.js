import React, { useState, useMemo, useEffect } from "react";
import { useIntl } from "react-intl";
import { Modal } from "react-bootstrap";
import { useToasts } from "react-toast-notifications";
import { Info } from "@material-ui/icons";
import BudgetField from "../../PageList/components/fieldRenderers/BudgetField";
import ROIField from "../../PageList/components/fieldRenderers/ROIField";
import PromotionDateField from "../../PageList/components/fieldRenderers/PromotionDateField";
import AutoIncreaseBudgetField from "../../PageList/components/fieldRenderers/AutoIncreaseBudgetField";
import { DeleteIcon } from "./icon/DeleteIcon";
import { calculateBudgetWithMinMax, calculateROIWithMinMax } from "../utils/bulkEditFormatters";
import { validateBulkActionForm, validateField } from "../utils/bulkEditValidators";
import { BULK_EDIT_FIELDS } from "../../constants";

export const BulkActionModal = ({
  show,
  onHide,
  selectedCampaignIds,
  onApply,
  campaignsData,
  setCampaignsData,
  selectedFields,
  onFieldToggle,
  actualCampaigns = [],
}) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();

  // Tính số lượng fields đang được tick
  const selectedFieldsCount = useMemo(() => {
    return Object.values(selectedFields).filter(Boolean).length;
  }, [selectedFields]);

  const getInitialFormData = () => ({
    [BULK_EDIT_FIELDS.BUDGET]: {
      adjustmentType: "fixed",
      fixedBudget: "",
      adjustDirection: "increase",
      adjustValue: "",
      adjustUnit: "%",
      maxBudget: "",
      minBudget: "",
    },
    [BULK_EDIT_FIELDS.TARGET_ROI]: {
      adjustmentType: "fixed",
      fixedRoi: "",
      adjustDirection: "increase",
      adjustValue: "",
      adjustUnit: "%",
      maxRoi: "",
      minRoi: "",
    },
    [BULK_EDIT_FIELDS.PROMOTION_DATE]: {
      enabled: false,
      reduceRoi: "10%",
      increaseBudget: 50,
      increaseLimit: 1,
    },
    [BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]: {
      enabled: false,
      increaseBudget: 50,
      increaseLimit: 1,
    },
  });

  const [formData, setFormData] = useState(getInitialFormData());
  const [budgetError, setBudgetError] = useState({});
  const [targetRoiError, setTargetRoiError] = useState({});

  useEffect(() => {
    if (show) {
      setFormData(getInitialFormData());
      setBudgetError({});
      setTargetRoiError({});
    }
  }, [show]);

  const handleBudgetValidate = (field, error) => {
    setBudgetError(prev => ({
      ...prev,
      [field]: error || null,
    }));
  };

  const handleTargetRoiValidate = (field, error) => {
    setTargetRoiError(prev => ({
      ...prev,
      [field]: error || null,
    }));
  };

  const handleFieldToggle = (field) => {
    // Gọi callback để update selectedFields ở parent (BulkEdit)
    onFieldToggle(field);
  };

  const handleFieldChange = (field, key, value) => {
    setFormData((prev) => {
      const newFieldData = {
        ...prev[field],
        [key]: value,
      };
      // Clear adjustValue khi đổi adjustUnit cho budget hoặc target_roi
      if (key === "adjustUnit" && (field === BULK_EDIT_FIELDS.BUDGET || field === BULK_EDIT_FIELDS.TARGET_ROI)) {
        newFieldData.adjustValue = "";
      }
      return {
        ...prev,
        [field]: newFieldData,
      };
    });
  };

  const handleApply = () => {
    if (selectedCampaignIds.length === 0) {
      return;
    }

    // Validate form trước khi apply
    const validation = validateBulkActionForm({
      formData,
      selectedFields,
      selectedCampaignIds,
      actualCampaigns,
      campaignsData,
      formatMessage,
      calculateBudgetWithMinMax,
      calculateROIWithMinMax,
    });
    if (!validation.isValid) {
      addToast(validation.errorMessage, { appearance: "error" });
      return;
    }

    // Apply formData vào campaignsData của các campaigns đã chọn và validate
    const errors = {};

    selectedCampaignIds.forEach((campaignId) => {
      const campaign = actualCampaigns.find(c => c.id === campaignId);
      if (!campaign) return;

      const campaignData = campaignsData[campaignId] || {};
      const newFieldData = {};
      const campaignErrors = {};

      if (selectedFields?.[BULK_EDIT_FIELDS.BUDGET]) {
        const budgetData = formData[BULK_EDIT_FIELDS.BUDGET];
        
        if (budgetData.adjustmentType === "adjust") {
          const currentBudget = campaignData[BULK_EDIT_FIELDS.BUDGET]?.fixedBudget 
            || campaign?.budget 
            || 0;
          const calculatedBudget = calculateBudgetWithMinMax(budgetData, currentBudget);

          // Chuyển sang fixed với giá trị đã tính
          newFieldData[BULK_EDIT_FIELDS.BUDGET] = {
            adjustmentType: "fixed",
            fixedBudget: calculatedBudget,
          };
        } else {
          // Fixed budget
          newFieldData[BULK_EDIT_FIELDS.BUDGET] = { ...budgetData };
        }
        
        if (newFieldData[BULK_EDIT_FIELDS.BUDGET]) {
          const error = validateField(BULK_EDIT_FIELDS.BUDGET, newFieldData[BULK_EDIT_FIELDS.BUDGET], campaign);
          campaignErrors[BULK_EDIT_FIELDS.BUDGET] = error || null; // null để đánh dấu cần clear error
        }
      }

      if (selectedFields?.[BULK_EDIT_FIELDS.TARGET_ROI]) {
        const roiData = formData[BULK_EDIT_FIELDS.TARGET_ROI];
        
        if (roiData.adjustmentType === "adjust") {
          // Tính toán giá trị mới
          const currentROI = campaignData[BULK_EDIT_FIELDS.TARGET_ROI]?.fixedRoi 
            || campaign?.roas_value 
            || 0;
          const calculatedROI = calculateROIWithMinMax(roiData, currentROI);

          // Chuyển sang fixed với giá trị đã tính
          newFieldData[BULK_EDIT_FIELDS.TARGET_ROI] = {
            adjustmentType: "fixed",
            fixedRoi: calculatedROI,
          };
        } else {
          // Fixed ROI
          newFieldData[BULK_EDIT_FIELDS.TARGET_ROI] = { ...roiData };
        }
        
        if (newFieldData[BULK_EDIT_FIELDS.TARGET_ROI]) {
          const error = validateField(BULK_EDIT_FIELDS.TARGET_ROI, newFieldData[BULK_EDIT_FIELDS.TARGET_ROI], campaign);
          campaignErrors[BULK_EDIT_FIELDS.TARGET_ROI] = error || null; // null để đánh dấu cần clear error
        }
      }

      if (selectedFields?.[BULK_EDIT_FIELDS.PROMOTION_DATE]) {
        newFieldData[BULK_EDIT_FIELDS.PROMOTION_DATE] = { ...formData[BULK_EDIT_FIELDS.PROMOTION_DATE] };
        
        if (newFieldData[BULK_EDIT_FIELDS.PROMOTION_DATE]) {
          const error = validateField(BULK_EDIT_FIELDS.PROMOTION_DATE, newFieldData[BULK_EDIT_FIELDS.PROMOTION_DATE], campaign);
          campaignErrors[BULK_EDIT_FIELDS.PROMOTION_DATE] = error || null; // null để đánh dấu cần clear error
        }
      }

      if (selectedFields?.[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]) {
        newFieldData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] = { ...formData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] };
        
        if (newFieldData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]) {
          const error = validateField(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, newFieldData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET], campaign);
          campaignErrors[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] = error || null; // null để đánh dấu cần clear error
        }
      }

      errors[campaignId] = campaignErrors;

      setCampaignsData((prev) => {
        return {
          ...prev,
          [campaignId]: {
            ...campaignData,
            ...newFieldData,
          },
        };
      });
    });

    if (onApply) {
      onApply(errors);
    }
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>{formatMessage({ defaultMessage: "Thao tác điều chỉnh" })}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Warning Message */}
        <div className='mb-4 d-flex align-items-center' style={{
          fontSize: 14,
          backgroundColor: '#3699ff3b',
          padding: 10,
          borderRadius: 8,
          border: '1px solid #3699ff'
        }}>
          <Info style={{ color: '#3699ff' }} />
          <div className='ml-2'>
            {formatMessage({ defaultMessage: 'Nếu không có nhu cầu chỉnh sửa, vui lòng xoá cấu hình để tránh hệ thống cập nhật theo giá trị mặc định.' })}
          </div>
        </div>

        {/* Section: Điều chỉnh ngân sách */}
        {selectedFields?.[BULK_EDIT_FIELDS.BUDGET] && (
          <div className="mb-4" style={{ border: '1px solid #e4e6ef', borderRadius: '8px', padding: '16px', backgroundColor: '#ffffff' }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="mb-0">{formatMessage({ defaultMessage: "Điều chỉnh ngân sách" })}</h6>
              {(() => {
                const isDisabled = selectedFields[BULK_EDIT_FIELDS.BUDGET] && selectedFieldsCount === 1;
                return (
                  <DeleteIcon
                    onClick={() => {
                      if (isDisabled) return;
                      handleFieldToggle(BULK_EDIT_FIELDS.BUDGET);
                    }}
                    style={{
                      opacity: isDisabled ? 0.5 : 1,
                      cursor: isDisabled ? "not-allowed" : "pointer"
                    }}
                  />
                );
              })()}
            </div>
            <BudgetField
              formData={formData[BULK_EDIT_FIELDS.BUDGET]}
              onChange={(key, value) => handleFieldChange(BULK_EDIT_FIELDS.BUDGET, key, value)}
              showMinMax={true}
              error={budgetError}
              onValidate={handleBudgetValidate}
            />
          </div>
        )}

        {/* Section: Điều chỉnh ROI mục tiêu */}
        {selectedFields?.[BULK_EDIT_FIELDS.TARGET_ROI] && (
          <div className="mb-4" style={{ border: '1px solid #e4e6ef', borderRadius: '8px', padding: '16px', backgroundColor: '#ffffff' }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="mb-0">{formatMessage({ defaultMessage: "Điều chỉnh ROI mục tiêu" })}</h6>
              {(() => {
                const isDisabled = selectedFields[BULK_EDIT_FIELDS.TARGET_ROI] && selectedFieldsCount === 1;
                return (
                  <DeleteIcon
                    onClick={() => {
                      if (isDisabled) return;
                      handleFieldToggle(BULK_EDIT_FIELDS.TARGET_ROI);
                    }}
                    style={{
                      opacity: isDisabled ? 0.5 : 1,
                      cursor: isDisabled ? "not-allowed" : "pointer"
                    }}
                  />
                );
              })()}
            </div>
            <ROIField
              formData={formData[BULK_EDIT_FIELDS.TARGET_ROI]}
              onChange={(key, value) => handleFieldChange(BULK_EDIT_FIELDS.TARGET_ROI, key, value)}
              showMinMax={true}
              error={targetRoiError}
              onValidate={handleTargetRoiValidate}
            />
          </div>
        )}

        {/* Section: Điều chỉnh ngày khuyến mãi */}
        {selectedFields?.[BULK_EDIT_FIELDS.PROMOTION_DATE] && (
          <div className="mb-4" style={{ border: '1px solid #e4e6ef', borderRadius: '8px', padding: '16px', backgroundColor: '#ffffff' }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="mb-0">{formatMessage({ defaultMessage: "Điều chỉnh ngày khuyến mãi" })}</h6>
              {(() => {
                const isDisabled = selectedFields[BULK_EDIT_FIELDS.PROMOTION_DATE] && selectedFieldsCount === 1;
                return (
                  <DeleteIcon
                    onClick={() => {
                      if (isDisabled) return;
                      handleFieldToggle(BULK_EDIT_FIELDS.PROMOTION_DATE);
                    }}
                    style={{
                      opacity: isDisabled ? 0.5 : 1,
                      cursor: isDisabled ? "not-allowed" : "pointer"
                    }}
                  />
                );
              })()}
            </div>
            <PromotionDateField
              formData={formData[BULK_EDIT_FIELDS.PROMOTION_DATE]}
              onChange={(key, value) => handleFieldChange(BULK_EDIT_FIELDS.PROMOTION_DATE, key, value)}
              campaign={null}
            />
          </div>
        )}

        {/* Section: Điều chỉnh tự động tăng ngân sách */}
        {selectedFields?.[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] && (
          <div className="mb-4" style={{ border: '1px solid #e4e6ef', borderRadius: '8px', padding: '16px', backgroundColor: '#ffffff' }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="mb-0">{formatMessage({ defaultMessage: "Điều chỉnh tự động tăng ngân sách" })}</h6>
              {(() => {
                const isDisabled = selectedFields[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] && selectedFieldsCount === 1;
                return (
                  <DeleteIcon
                    onClick={() => {
                      if (isDisabled) return;
                      handleFieldToggle(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET);
                    }}
                    style={{
                      opacity: isDisabled ? 0.5 : 1,
                      cursor: isDisabled ? "not-allowed" : "pointer"
                    }}
                  />
                );
              })()}
            </div>
            <AutoIncreaseBudgetField
              formData={formData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]}
              onChange={(key, value) => handleFieldChange(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, key, value)}
            />
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <button
          type="button"
          className="btn btn-light btn-elevate"
          onClick={onHide}
        >
          {formatMessage({ defaultMessage: "Hủy" })}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-elevate"
          onClick={handleApply}
        >
          {formatMessage({ defaultMessage: "Cập nhật" })}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

