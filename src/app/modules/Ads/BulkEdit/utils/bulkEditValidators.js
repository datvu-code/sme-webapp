import { BUDGET_MIN, BUDGET_MAX, BULK_EDIT_FIELDS } from '../../constants';

export const validateField = (field, formData, campaign) => {
  if (field === BULK_EDIT_FIELDS.NAME) {
    const value = formData.name?.trim() || "";
    if (!value) {
      return "Tên chiến dịch không được để trống";
    }
    if (value.length < 1) {
      return "Tên chiến dịch phải có ít nhất 1 ký tự";
    }
    if (value.length > 500) {
      return "Tên chiến dịch không được vượt quá 500 ký tự";
    }
    return null;
  }

  if (field === BULK_EDIT_FIELDS.BUDGET) {
    if (formData.adjustmentType === "fixed") {
      const value = formData.fixedBudget;
      if (!value || value < BUDGET_MIN) {
        return "Ngân sách phải lớn hơn 100000";
      }
      if (value > BUDGET_MAX) {
        return "Ngân sách không được vượt quá 99,999,999,900";
      }
    } else {
      const value = formData.adjustValue;
      if (formData.adjustUnit === "%") {
        if (!value || value < 1) {
          return "Giá trị phải từ 1 đến 100";
        }
        if (value > 100) {
          return "Giá trị không được vượt quá 100";
        }
      } else {
        if (!value && value !== 0) {
          return "Giá trị không được để trống";
        }
        if (value > BUDGET_MAX) {
          return "Giá trị không được vượt quá 99,999,999,900";
        }
      }
    }
    return null;
  }

  if (field === BULK_EDIT_FIELDS.TARGET_ROI) {
    if (formData.adjustmentType === "fixed") {
      const value = formData.fixedRoi;
      if (!value || value < 0.1) {
        return "ROI phải lớn hơn 0.1";
      }
      if (value > 20) {
        return "ROI không được vượt quá 20";
      }
    } else {
      const value = formData.adjustValue;
      if (!value || value === 0 || value === "") {
        return "Vui lòng nhập giá trị điều chỉnh";
      }
      if (formData.adjustUnit === "%") {
        if (value < 1) {
          return "Giá trị phải từ 1 đến 100";
        }
        if (value > 100) {
          return "Giá trị không được vượt quá 100";
        }
      } else {
        if (value < 0.1) {
          return "Giá trị phải từ 0.1 đến 20";
        }
        if (value > 20) {
          return "Giá trị không được vượt quá 20";
        }
      }
    }
    return null;
  }

  if (field === BULK_EDIT_FIELDS.PROMOTION_DATE) {
    if (formData.enabled) {
      const increaseBudget = formData.increaseBudget;
      if (!increaseBudget || increaseBudget < 50) {
        return "Tăng ngân sách phải từ 50 đến 300";
      }
      if (increaseBudget > 300) {
        return "Tăng ngân sách không được vượt quá 300";
      }
      const increaseLimit = formData.increaseLimit;
      if (!increaseLimit || increaseLimit < 1) {
        return "Giới hạn tăng phải từ 1 đến 10";
      }
      if (increaseLimit > 10) {
        return "Giới hạn tăng không được vượt quá 10";
      }
    }
    return null;
  }

  if (field === BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET) {
    if (formData.enabled) {
      const increaseBudget = formData.increaseBudget;
      if (!increaseBudget || increaseBudget < 50) {
        return "Tăng ngân sách phải từ 50 đến 300";
      }
      if (increaseBudget > 300) {
        return "Tăng ngân sách không được vượt quá 300";
      }
      const increaseLimit = formData.increaseLimit;
      if (!increaseLimit || increaseLimit < 1) {
        return "Giới hạn tăng phải từ 1 đến 10";
      }
      if (increaseLimit > 10) {
        return "Giới hạn tăng không được vượt quá 10";
      }
    }
    return null;
  }

  return null;
};

/**
 * Validate tất cả campaigns (không chỉ selected)
 */
export const validateAllCampaigns = (campaignsData, campaignIds, selectedFields, campaigns) => {
  const errors = {};

  campaignIds.forEach(campaignId => {
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return;

    const campaignData = campaignsData[campaignId] || {};
    const campaignErrors = {};

    // Validate name (luôn validate, không phụ thuộc selectedFields)
    if (campaignData[BULK_EDIT_FIELDS.NAME] !== undefined) {
      const error = validateField(BULK_EDIT_FIELDS.NAME, campaignData, campaign);
      if (error) campaignErrors[BULK_EDIT_FIELDS.NAME] = error;
    }

    if (selectedFields[BULK_EDIT_FIELDS.BUDGET] && campaignData[BULK_EDIT_FIELDS.BUDGET]) {
      const error = validateField(BULK_EDIT_FIELDS.BUDGET, campaignData[BULK_EDIT_FIELDS.BUDGET], campaign);
      if (error) campaignErrors[BULK_EDIT_FIELDS.BUDGET] = error;
    }

    if (selectedFields[BULK_EDIT_FIELDS.TARGET_ROI] && campaignData[BULK_EDIT_FIELDS.TARGET_ROI]) {
      const error = validateField(BULK_EDIT_FIELDS.TARGET_ROI, campaignData[BULK_EDIT_FIELDS.TARGET_ROI], campaign);
      if (error) campaignErrors[BULK_EDIT_FIELDS.TARGET_ROI] = error;
    }

    if (selectedFields[BULK_EDIT_FIELDS.PROMOTION_DATE] && campaignData[BULK_EDIT_FIELDS.PROMOTION_DATE]) {
      const error = validateField(BULK_EDIT_FIELDS.PROMOTION_DATE, campaignData[BULK_EDIT_FIELDS.PROMOTION_DATE], campaign);
      if (error) campaignErrors[BULK_EDIT_FIELDS.PROMOTION_DATE] = error;
    }

    if (selectedFields[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] && campaignData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]) {
      const error = validateField(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, campaignData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET], campaign);
      if (error) campaignErrors[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] = error;
    }

    if (Object.keys(campaignErrors).length > 0) {
      errors[campaignId] = campaignErrors;
    }
  });

  return errors;
};

export const validateBulkActionForm = ({
  formData,
  selectedFields,
  selectedCampaignIds,
  actualCampaigns,
  campaignsData,
  formatMessage,
  calculateBudgetWithMinMax,
  calculateROIWithMinMax,
}) => {
  // Validate budget
  if (selectedFields?.[BULK_EDIT_FIELDS.BUDGET]) {
    const budgetData = formData.budget;
    
    if (budgetData.adjustmentType === "adjust") {
      // Validate adjustValue
      if (!budgetData.adjustValue || budgetData.adjustValue === 0) {
        return {
          isValid: false,
          errorMessage: formatMessage({ defaultMessage: "Vui lòng nhập giá trị điều chỉnh ngân sách" }),
        };
      }

      if (budgetData.adjustUnit === "%") {
        if (budgetData.adjustValue < 1 || budgetData.adjustValue > 100) {
          return {
            isValid: false,
            errorMessage: formatMessage({ defaultMessage: "Giá trị điều chỉnh phải từ 1 đến 100%" }),
          };
        }
      } else {
        if (!budgetData.adjustValue || budgetData.adjustValue < 1) {
          return {
            isValid: false,
            errorMessage: formatMessage({ defaultMessage: "Giá trị điều chỉnh phải lớn hơn 0" }),
          };
        }
        if (budgetData.adjustValue > BUDGET_MAX) {
          return {
            isValid: false,
            errorMessage: formatMessage({ defaultMessage: "Giá trị điều chỉnh không được vượt quá 99,999,999,900 đ" }),
          };
        }
      }
    } else {
      // Validate fixed budget
      if (!budgetData.fixedBudget || budgetData.fixedBudget < 1) {
        return {
          isValid: false,
          errorMessage: formatMessage({ defaultMessage: "Ngân sách phải lớn hơn 0" }),
        };
      }
      if (budgetData.fixedBudget > BUDGET_MAX) {
        return {
          isValid: false,
          errorMessage: formatMessage({ defaultMessage: "Ngân sách không được vượt quá 99,999,999,900 đ" }),
        };
      }
    }
  }

  // Validate target_roi
  if (selectedFields?.[BULK_EDIT_FIELDS.TARGET_ROI]) {
    const roiData = formData.target_roi;
    
    if (roiData.adjustmentType === "adjust") {
      if (!roiData.adjustValue || roiData.adjustValue === 0) {
        return {
          isValid: false,
          errorMessage: formatMessage({ defaultMessage: "Vui lòng nhập giá trị điều chỉnh ROI" }),
        };
      }

      if (roiData.adjustUnit === "%") {
        if (roiData.adjustValue < 1 || roiData.adjustValue > 100) {
          return {
            isValid: false,
            errorMessage: formatMessage({ defaultMessage: "Giá trị điều chỉnh ROI phải từ 1 đến 100%" }),
          };
        }
      } else {
        if (roiData.adjustValue < 0.1 || roiData.adjustValue > 20) {
          return {
            isValid: false,
            errorMessage: formatMessage({ defaultMessage: "Giá trị điều chỉnh ROI phải từ 0.1 đến 20" }),
          };
        }
      }
    } else {
      if (!roiData.fixedRoi || roiData.fixedRoi < 0.1 || roiData.fixedRoi > 20) {
        return {
          isValid: false,
          errorMessage: formatMessage({ defaultMessage: "ROI phải từ 0.1 đến 20" }),
        };
      }
    }
  }

  return { isValid: true, errorMessage: null };
};

