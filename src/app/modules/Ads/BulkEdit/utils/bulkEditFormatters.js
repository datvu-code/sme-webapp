import { calculatePreview } from '../../PageList/utils/previewCalculators';
import { BULK_EDIT_FIELDS } from '../../constants';

/**
 * Tính toán budget với min/max validation
 */
export const calculateBudgetWithMinMax = (formData, currentBudget) => {
  if (!formData.adjustValue || formData.adjustValue === 0) {
    return currentBudget;
  }

  let t = currentBudget;
  const adjustValue = formData.adjustValue || 0;

  // Tính toán giá trị mới
  if (formData.adjustDirection === "increase") {
    if (formData.adjustUnit === "%") {
      t = currentBudget + (currentBudget * adjustValue / 100);
    } else {
      t = currentBudget + adjustValue;
    }
  } else {
    if (formData.adjustUnit === "%") {
      t = currentBudget - (currentBudget * adjustValue / 100);
    } else {
      // Nếu mức giảm (đ) >= ngân sách hiện tại => giữ nguyên
      t = currentBudget - adjustValue;
    }
  }

  // Áp dụng min/max validation (chỉ khi có giá trị)
  if (formData.adjustDirection === "increase") {
    // Khi tăng: t <= maxBudget (nếu có)
    if (formData.maxBudget && formData.maxBudget > 0) {
      if (t > formData.maxBudget) {
        t = formData.maxBudget;
      }
    }
  } else {
    // Khi giảm: logic đặc biệt
    if (formData.minBudget && formData.minBudget > 0) {
      // Nếu minBudget > y (ngân sách hiện tại) => giữ nguyên y
      if (formData.minBudget > currentBudget) {
        return currentBudget;
      }
      // Nếu t < minBudget và minBudget <= y => trả về minBudget
      if (t < formData.minBudget) {
        t = formData.minBudget;
      }
    }
  }

  // Xử lý giá trị âm: nếu < 0 thì set về 1 (không cho giá trị âm)
  if (t <= 0) {
    t = 1;
  }

  return Math.round(t);
};

/**
 * Tính toán ROI với min/max validation
 */
export const calculateROIWithMinMax = (formData, currentROI) => {
  if (!formData.adjustValue || formData.adjustValue === 0) {
    return currentROI;
  }

  let t = currentROI;
  const adjustValue = formData.adjustValue || 0;

  // Tính toán giá trị mới
  if (formData.adjustDirection === "increase") {
    if (formData.adjustUnit === "%") {
      t = currentROI + (currentROI * adjustValue / 100);
    } else {
      t = currentROI + adjustValue;
    }
  } else {
    if (formData.adjustUnit === "%") {
      t = currentROI - (currentROI * adjustValue / 100);
    } else {
      // Nếu mức giảm >= ROI hiện tại => giữ nguyên
      t = currentROI - adjustValue;
    }
  }

  // Áp dụng min/max validation (chỉ khi có giá trị)
  if (formData.adjustDirection === "increase") {
    if (formData.maxRoi && formData.maxRoi > 0) {
      if (t > formData.maxRoi) {
        t = formData.maxRoi;
      }
    }
  } else {
    if (formData.minRoi && formData.minRoi > 0) {
      if (formData.minRoi > currentROI) {
        return currentROI;
      }
      if (t < formData.minRoi) {
        t = formData.minRoi;
      }
    }
  }

  // Xử lý giá trị <= 0: nếu <= 0 thì set về 0 (không cho giá trị âm)
  if (t <= 0) {
    t = 0;
  }

  // Làm tròn 1 chữ số thập phân cho ROI
  return Math.round(t * 10) / 10;
};

export const formatCampaignDataForSubmit = (field, formData, campaign) => {
  if (field === BULK_EDIT_FIELDS.BUDGET) {
    const preview = calculatePreview(field, formData, campaign);
    const finalBudget = preview?.resultValue || campaign?.budget || 0;
    return { budget: finalBudget };
  }

  if (field === BULK_EDIT_FIELDS.TARGET_ROI) {
    const preview = calculatePreview(field, formData, campaign);
    const finalROI = preview?.resultValue || campaign?.target_roi || 0;
    return { roas_value: finalROI };
  }

  if (field === BULK_EDIT_FIELDS.PROMOTION_DATE) {
    const reducePercent = parseInt(formData.reduceRoi || "10%") || 10;
    const remainingPercent = 100 - reducePercent; // 90, 80, hoặc 70

    const campaignInfo = {
      t_promotion_day_on: formData.enabled ? 1 : 0,
    };

    if (formData.enabled) {
      campaignInfo.t_pd_roas_bid_multiplier = remainingPercent; // 90, 80, hoặc 70
      campaignInfo.t_pd_budget_increase_percent = formData.increaseBudget || 50;
      campaignInfo.t_pd_increase_limit = formData.increaseLimit || 1;
    }

    return campaignInfo;
  }

  if (field === BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET) {
    const campaignInfo = {
      t_auto_budget_enabled: formData.enabled ? 1 : 0,
    };

    if (formData.enabled) {
      campaignInfo.t_budget_increase_percent = formData.increaseBudget || 50;
      campaignInfo.t_increase_limit = formData.increaseLimit || 1;
    }

    return campaignInfo;
  }

  return {};
};

export const formatBulkUpdatePayload = (campaignsData, campaignIds, selectedFields, campaigns) => {
  return campaignIds.map(campaignId => {
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return null;

    const campaignData = campaignsData[campaignId] || {};
    const payload = { id: campaignId, ref_id: campaignData[BULK_EDIT_FIELDS.REF_ID] };

    if (campaignData[BULK_EDIT_FIELDS.NAME] !== undefined && campaignData[BULK_EDIT_FIELDS.NAME].trim() !== (campaign.name || "").trim()) {
      payload.name = campaignData[BULK_EDIT_FIELDS.NAME].trim();
    }

    // Chỉ include các field được chọn
    if (selectedFields[BULK_EDIT_FIELDS.BUDGET] && campaignData[BULK_EDIT_FIELDS.BUDGET]) {
      const budgetData = formatCampaignDataForSubmit(BULK_EDIT_FIELDS.BUDGET, campaignData[BULK_EDIT_FIELDS.BUDGET], campaign);
      Object.assign(payload, budgetData);
    }

    if (selectedFields[BULK_EDIT_FIELDS.TARGET_ROI] && campaignData[BULK_EDIT_FIELDS.TARGET_ROI]) {
      const roiData = formatCampaignDataForSubmit(BULK_EDIT_FIELDS.TARGET_ROI, campaignData[BULK_EDIT_FIELDS.TARGET_ROI], campaign);
      Object.assign(payload, roiData);
    }

    if (selectedFields[BULK_EDIT_FIELDS.PROMOTION_DATE] && campaignData[BULK_EDIT_FIELDS.PROMOTION_DATE]) {
      const promotionData = formatCampaignDataForSubmit(BULK_EDIT_FIELDS.PROMOTION_DATE, campaignData[BULK_EDIT_FIELDS.PROMOTION_DATE], campaign);
      Object.assign(payload, promotionData);
    }

    if (selectedFields[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] && campaignData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]) {
      const autoBudgetData = formatCampaignDataForSubmit(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, campaignData[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET], campaign);
      Object.assign(payload, autoBudgetData);
    }

    return payload;
  }).filter(Boolean);
};

