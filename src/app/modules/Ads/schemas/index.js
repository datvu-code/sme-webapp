import * as Yup from "yup";
import { EDIT_CAMPAIGN_SCRIPT } from "../PageEdit/components/EditCampaignScript";
import { OBJECT_CAMPAIGN_TYPE_PRODUCT, SCHEDULE_START_END } from "../constants";

// simple max length for ROI target field
export const MAX_CHAR_TARGET_ROI = 255;
export const MAX_CHAR_NAME = 500;
export const MIN_BUDGET = 100000;
export const MAX_BUDGET = 99999999900;
export const MAX_INCREASE_PERCENTAGE = 300;
export const MIN_INCREASE_PERCENTAGE = 50;
export const MAX_INCREASE_LIMIT = 10;
export const MIN_INCREASE_LIMIT = 1;
export const MAX_ROI = 20;
export const MIN_ROI = 0.1;
export const ENABLE = 'ENABLE';
export const DISABLE = 'DISABLE';

export const EditCampaignSchema = () => {
  return {
    [EDIT_CAMPAIGN_SCRIPT.target_roi]: Yup.number()
      .required("Nhập ROAS tối thiểu dự kiến của bạn để tiếp tục")
      .typeError("Nhập ROAS tối thiểu dự kiến của bạn để tiếp tục")
      .min(MIN_ROI, `Nhập mục tiêu ROI từ 0,1-20.`)
      .max(MAX_ROI, `Nhập mục tiêu ROI từ 0,1-20.`),
    [EDIT_CAMPAIGN_SCRIPT.daily_budget]: Yup.number()
      .required("Cần chọn ngân sách")
      .typeError("Cần chọn ngân sách")
      .test("not-zero", "Cần chọn ngân sách", (value) => {
        return value !== 0 && value !== null && value !== undefined;
      })
      .test("not-negative", "Cần chọn ngân sách", (value) => {
        if (value === null || value === undefined) return true;
        return value >= 0;
      })
      .test("min-100000", `Ngân sách phải lớn hơn ${MIN_BUDGET}`, (value) => {
        if (value === null || value === undefined || value === 0) return true;
        return value >= MIN_BUDGET;
      })
      .min(1, "Cần chọn ngân sách")
      .max(
        MAX_BUDGET,
        `Số ngân sách không hợp lệ. Vui lòng nhập ngân sách trong phạm vi ${MAX_BUDGET}.`
      ),
    [EDIT_CAMPAIGN_SCRIPT.increase_percentage]: Yup.number()
      .required("Cần nhập tỉ lệ phần trăm tăng")
      .typeError("Cần nhập tỉ lệ phần trăm tăng")
      .min(
        MIN_INCREASE_PERCENTAGE,
        `Cần nhập tỉ lệ phần trăm tăng tối thiểu là ${MIN_INCREASE_PERCENTAGE}%`
      )
      .max(
        MAX_INCREASE_PERCENTAGE,
        `Cần nhập tỉ lệ phần trăm tăng tối đa là ${MAX_INCREASE_PERCENTAGE}%`
      ),
    [EDIT_CAMPAIGN_SCRIPT.increase_limit]: Yup.number()
      .required("Cần nhập giới hạn tăng")
      .typeError("Cần nhập giới hạn tăng")
      .min(
        MIN_INCREASE_LIMIT,
        `Cần nhập giới hạn tăng tối thiểu là ${MIN_INCREASE_LIMIT}`
      )
      .max(
        MAX_INCREASE_LIMIT,
        `Cần nhập giới hạn tăng tối đa là ${MAX_INCREASE_LIMIT}`
      ),
    [EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_percentage]: Yup.number()
      .required("Cần nhập tỉ lệ phần trăm tăng")
      .typeError("Cần nhập tỉ lệ phần trăm tăng")
      .min(
        MIN_INCREASE_PERCENTAGE,
        `Cần nhập tỉ lệ phần trăm tăng tối thiểu là ${MIN_INCREASE_PERCENTAGE}%`
      )
      .max(
        MAX_INCREASE_PERCENTAGE,
        `Cần nhập tỉ lệ phần trăm tăng tối đa là ${MAX_INCREASE_PERCENTAGE}%`
      ),
    [EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_limit]: Yup.number()
      .required("Cần nhập giới hạn tăng")
      .typeError("Cần nhập giới hạn tăng")
      .min(
        MIN_INCREASE_LIMIT,
        `Cần nhập giới hạn tăng tối thiểu là ${MIN_INCREASE_LIMIT}`
      )
      .max(
        MAX_INCREASE_LIMIT,
        `Cần nhập giới hạn tăng tối đa là ${MAX_INCREASE_LIMIT}`
      ),
    [EDIT_CAMPAIGN_SCRIPT.name]: Yup.string()
      .required("Nhập tên chiến dịch")
      .max(
        MAX_CHAR_NAME,
        `Tên chiến dịch không được vượt quá ${MAX_CHAR_NAME} ký tự`
      ),
    [EDIT_CAMPAIGN_SCRIPT.schedule_end_time]: Yup.date()
      .nullable()
      .when(EDIT_CAMPAIGN_SCRIPT.schedule_set_end_time, {
        is: true,
        then: (schema) => schema.required("Chọn thời gian kết thúc"),
        otherwise: (schema) => schema.nullable(),
      }),
  };
};

export const validationEditSchema = Yup.object().shape(EditCampaignSchema());

export const map_api_data_to_initial_values = (apiData) => {
  if (!apiData) {
    return undefined;
  }

  // Convert date string to Date object
  const parseDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString);
  };

  const toBoolean = (value) => {
    return value === 1 || value === true;
  };

  return {
    [EDIT_CAMPAIGN_SCRIPT.objective_type]:
      apiData.objective_type || OBJECT_CAMPAIGN_TYPE_PRODUCT,
    [EDIT_CAMPAIGN_SCRIPT.target_roi]: apiData.roas_value ?? "",
    [EDIT_CAMPAIGN_SCRIPT.daily_budget]: apiData.budget ?? "",
    [EDIT_CAMPAIGN_SCRIPT.name]: apiData.name || "",
    [EDIT_CAMPAIGN_SCRIPT.advertise_all_products]:
      apiData.advertise_all_products || false,
    [EDIT_CAMPAIGN_SCRIPT.selected_products]: apiData.selected_products || [],
    [EDIT_CAMPAIGN_SCRIPT.auto_budget_increase]: toBoolean(
      apiData.t_auto_budget_enabled
    ),
    [EDIT_CAMPAIGN_SCRIPT.increase_percentage]:
      apiData.t_budget_increase_percent ?? 50,
    [EDIT_CAMPAIGN_SCRIPT.increase_limit]: apiData.t_increase_limit ?? 10,
    [EDIT_CAMPAIGN_SCRIPT.schedule_start_time]:
      parseDate(apiData.t_schedule_start_time) || new Date(),
    [EDIT_CAMPAIGN_SCRIPT.schedule_end_time]: parseDate(
      apiData.t_schedule_end_time
    ),
    [EDIT_CAMPAIGN_SCRIPT.schedule_set_end_time]:
      apiData.t_schedule_type === SCHEDULE_START_END,
    [EDIT_CAMPAIGN_SCRIPT.set_promotion_day]: toBoolean(
      apiData.t_promotion_day_on
    ),
    [EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule]: toBoolean(
      apiData.t_pd_auto_schedule_enable
    ),
    [EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_percentage]:
      apiData.t_pd_budget_increase_percent ?? 50,
    [EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_limit]:
      apiData.t_pd_increase_limit ?? 10,
    [EDIT_CAMPAIGN_SCRIPT.promotion_day_roi_reduction]:
      apiData.t_pd_roas_bid_multiplier ?? 80,
    [EDIT_CAMPAIGN_SCRIPT.status]: apiData.status || ENABLE,
    [EDIT_CAMPAIGN_SCRIPT.store_id]: apiData.store_id || 0,
    [EDIT_CAMPAIGN_SCRIPT.item_group_ids]: apiData.t_item_group_ids || [],
  };
};
