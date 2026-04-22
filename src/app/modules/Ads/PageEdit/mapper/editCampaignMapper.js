import _ from "lodash";
import { SCHEDULE_FROM_NOW, SCHEDULE_START_END } from "../../constants";
import { EDIT_CAMPAIGN_SCRIPT } from "../components/EditCampaignScript";
import { formatDateTime } from "../../utils";

export const toBoolean = (value) => {
  if (value === null || value === undefined || isNaN(value)) return 0;
  return value ? 1 : 0;
};

// Helper function to safely format date
const formatDateValue = (date) => {
  if (!date) return null;
  return formatDateTime(date);
};

export const editCampaignMapper = (values) => {
  return {
    budget: Number(_.get(values, EDIT_CAMPAIGN_SCRIPT.daily_budget)),
    name: _.get(values, EDIT_CAMPAIGN_SCRIPT.name),
    objective_type: _.get(values, EDIT_CAMPAIGN_SCRIPT.objective_type),

    roas_value: _.get(values, EDIT_CAMPAIGN_SCRIPT.target_roi),

    t_auto_budget_enabled: toBoolean(
      _.get(values, EDIT_CAMPAIGN_SCRIPT.auto_budget_increase)
    ),
    t_budget_increase_percent: _.get(
      values,
      EDIT_CAMPAIGN_SCRIPT.increase_percentage
    ),
    t_increase_limit: _.get(values, EDIT_CAMPAIGN_SCRIPT.increase_limit),

    t_promotion_day_on: toBoolean(
      _.get(values, EDIT_CAMPAIGN_SCRIPT.set_promotion_day)
    ),
    t_pd_auto_schedule_enable: toBoolean(
      _.get(values, EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule)
    ),
    t_pd_roas_bid_multiplier: _.get(
      values,
      EDIT_CAMPAIGN_SCRIPT.promotion_day_roi_reduction
    ),
    t_pd_budget_increase_percent: _.get(
      values,
      EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_percentage
    ),
    t_pd_increase_limit: _.get(
      values,
      EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_limit
    ),

    t_schedule_start_time: formatDateValue(
      _.get(values, EDIT_CAMPAIGN_SCRIPT.schedule_start_time)
    ),

    t_schedule_end_time: formatDateValue(
      _.get(values, EDIT_CAMPAIGN_SCRIPT.schedule_end_time)
    ),

    t_schedule_type: _.get(values, EDIT_CAMPAIGN_SCRIPT.schedule_set_end_time)
      ? SCHEDULE_START_END
      : SCHEDULE_FROM_NOW,
    t_item_group_ids: _.get(values, EDIT_CAMPAIGN_SCRIPT.selected_products)?.map(product => product.ref_id) || [],
  };
};
