import { BULK_EDIT_FIELDS } from '../../constants';

export const getInitialFormData = (field, campaign) => {
  if (field === BULK_EDIT_FIELDS.NAME) {
    return { name: campaign?.name || "" };
  }
  
  if (field === BULK_EDIT_FIELDS.BUDGET) {
    return {
      adjustmentType: "fixed",
      fixedBudget: campaign?.budget || 0,
      adjustDirection: "increase",
      adjustValue: 0,
      adjustUnit: "%",
    };
  }
  
  if (field === BULK_EDIT_FIELDS.TARGET_ROI) {
    return {
      adjustmentType: "fixed",
      fixedRoi: campaign?.roas_value || 0,
      adjustDirection: "increase",
      adjustValue: "",
      adjustUnit: "%",
    };
  }
  
  if (field === BULK_EDIT_FIELDS.PROMOTION_DATE) {
    let reduceRoi = "10%";
    
    if (campaign?.t_pd_roas_bid_multiplier) {
      const savedValue = Number(campaign.t_pd_roas_bid_multiplier);
      
      if (savedValue === 90) {
        reduceRoi = "10%";
      } else if (savedValue === 80) {
        reduceRoi = "20%";
      } else if (savedValue === 70) {
        reduceRoi = "30%";
      }
    }

    return {
      enabled: campaign?.t_promotion_day_on === 1 ? true : false,
      reduceRoi: reduceRoi,
      increaseBudget: campaign?.t_pd_budget_increase_percent || 50,
      increaseLimit: campaign?.t_pd_increase_limit || 1,
    };
  }
  
  if (field === BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET) {
    return {
      enabled: campaign?.t_auto_budget_enabled === 1 ? true : false,
      increaseBudget: campaign?.t_budget_increase_percent || 50,
      increaseLimit: campaign?.t_increase_limit || 1,
    };
  }
  
  return {};
};

