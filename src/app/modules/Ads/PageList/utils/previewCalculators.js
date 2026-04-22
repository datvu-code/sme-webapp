import { formatNumberToCurrency } from "../../../../../utils";
import { BULK_EDIT_FIELDS } from "../../constants";

/**
 * Tính toán preview text cho budget và ROI
 */
export const calculatePreview = (field, formData, campaign) => {
  if (field !== BULK_EDIT_FIELDS.BUDGET && field !== BULK_EDIT_FIELDS.TARGET_ROI) return null;

  // Config cho từng field type
  const config = {
    [BULK_EDIT_FIELDS.BUDGET]: {
      fixedKey: "fixedBudget",
      campaignKey: "budget",
      unit: "đ",
      formatValue: (val) => formatNumberToCurrency(val, 0),
      minValue: 0,
      maxValue: null,
      fixedText: (base) => `Ngân sách hằng ngày hôm nay là ${formatNumberToCurrency(base, 0)} VNĐ`,
      adjustText: (base, result, direction) => {
        const resultValue = result > 0 ? result : 0;
        const directionText = direction === "increase" ? "tăng lên" : "giảm còn";
        return `Ngân sách hằng ngày hôm nay là ${formatNumberToCurrency(base, 0)} VNĐ. Ngân sách của bạn sẽ ${directionText} ${formatNumberToCurrency(resultValue, 0)} VNĐ`;
      },
    },
    [BULK_EDIT_FIELDS.TARGET_ROI]: {
      fixedKey: "fixedRoi",
      campaignKey: "roas_value",
      unit: "%",
      formatValue: (val) => val.toFixed(1),
      minValue: 0.1,
      maxValue: 20,
      fixedText: (base) => `ROI mục tiêu là ${base}`,
      adjustText: (base, result) => {
        const resultValue = result > 0 ? result : 0;
        return `ROI mục tiêu là ${resultValue.toFixed(1)}`;
      },
    },
  };

  const fieldConfig = config[field];
  if (!fieldConfig) return null;

  const baseValue = formData.adjustmentType === "fixed" && formData[fieldConfig.fixedKey]
    ? formData[fieldConfig.fixedKey]
    : campaign?.[fieldConfig.campaignKey] || 0;

  if (formData.adjustmentType === "fixed") {
    return {
      text: fieldConfig.fixedText(baseValue),
      baseValue: baseValue,
      resultValue: baseValue,
    };
  }

  if (!formData.adjustValue || formData.adjustValue === 0) {
    return {
      text: fieldConfig.fixedText(baseValue),
      baseValue: baseValue,
      resultValue: baseValue,
    };
  }

  // Tính toán giá trị kết quả
  let result = baseValue;
  const adjustValue = Number(formData.adjustValue) || 0;

  if (formData.adjustDirection === "increase") {
    if (formData.adjustUnit === "%") {
      result = baseValue + (baseValue * adjustValue / 100);
    } else {
      result = baseValue + adjustValue;
    }
  } else {
    if (formData.adjustUnit === "%") {
      result = baseValue - (baseValue * adjustValue / 100);
    } else {
      result = baseValue - adjustValue;
    }
  }

  result = Number(result) || 0;

  return {
    text: fieldConfig.adjustText(baseValue, result, formData.adjustDirection),
    baseValue: baseValue,
    resultValue: result,
  };
};

/**
 * Tính toán preview text chung cho promotion_date và auto_increase_budget
 */
export const calculateBudgetIncreasePreview = (field, formData, campaign) => {
  if ((field !== BULK_EDIT_FIELDS.PROMOTION_DATE && field !== BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET) || !formData.enabled) {
    return null;
  }

  // y = ngân sách từ màn danh sách (hoặc user nhập nếu có trong tương lai)
  const y = campaign?.budget || 0;

  if (!formData.increaseBudget || !formData.increaseLimit) {
    return {
      text: `Ngân sách hằng ngày hôm nay là ${formatNumberToCurrency(y, 0)} VNĐ`,
      baseBudget: y,
      resultBudget: y,
    };
  }

  // z = y + (y * phần trăm tăng * giới hạn tăng)
  const increasePercent = formData.increaseBudget || 0;
  const increaseLimit = formData.increaseLimit || 1;
  const z = y + (y * increasePercent / 100 * increaseLimit);

  return {
    text: `Ngân sách hằng ngày hôm nay là ${formatNumberToCurrency(y, 0)} VNĐ. Ngân sách của bạn sẽ tăng lên tới ${formatNumberToCurrency(z, 0)} VNĐ`,
    baseBudget: y,
    resultBudget: z,
  };
};

