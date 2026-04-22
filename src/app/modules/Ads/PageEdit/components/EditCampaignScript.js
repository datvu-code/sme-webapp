import { useMemo } from "react";
import { useIntl } from "react-intl";

export const EDIT_CAMPAIGN_SCRIPT = {
  type: "campaign_type",

  // product ROI target field
  objective_type: "objective_type",
  target_roi: "roas_value",
  daily_budget: "budget",
  name: "name", // tên chiến dịch
  auto_budget_increase: "t_auto_budget_enabled", // tự động tăng ngân sách
  increase_percentage: "t_budget_increase_percent", // phần trăm tăng
  increase_limit: "t_increase_limit", // giới hạn tăng
  promotion_day_increase_percentage: "t_pd_budget_increase_percent", // phần trăm tăng ngày khuyến mãi
  promotion_day_increase_limit: "t_pd_increase_limit", // giới hạn tăng ngày khuyến mãi
  promotion_day_budget_limit: "promotion_day_budget_limit", // giới hạn ngân sách ngày khuyến mãi
  promotion_day_roi_reduction: "t_pd_roas_bid_multiplier", // phần trăm giảm ROI ngày khuyến mãi (90, 80, 70 tương ứng 10%, 20%, 30%)
  schedule_start_time: "t_schedule_start_time", // thời gian bắt đầu lịch trình
  schedule_timezone: "t_schedule_timezone", // múi giờ lịch trình
  schedule_set_end_time: "t_schedule_type", // checkbox đặt thời gian kết thúc
  schedule_end_time: "t_schedule_end_time", // thời gian kết thúc lịch trình
  set_promotion_day: "t_promotion_day_on", // ngày khuyến mãi
  use_tiktok_shop_promotion_schedule: "t_pd_auto_schedule_enable", // sử dụng lịch ngày khuyến mãi của TikTok Shop
  custom_promotion_dates: "custom_schedule_list", // ngày tùy chỉnh
  advertise_all_products: "advertise_all_products", // quảng cáo tất cả sản phẩm
  selected_products: "selected_products", // danh sách sản phẩm đã chọn
  status: "status", // trạng thái chiến dịch
  store_id: "store_id", // id của store
  item_group_ids: "t_item_group_ids", // danh sách id của sản phẩm
};

export class TemplateField {
  constructor(args) {
    this.required = !!args?.required ? args.required : false; //
    this.disable = !!args?.disable ? args.disable : false;
    this.checkDisable = !!args?.checkDisable ? args.checkDisable : null;
    this.label = args?.label || "";
    this.placeholder = args?.placeholder || "";
    this.name = args?.name || "";
    this.minValue = args?.minValue || null;
    this.maxValue = args?.maxValue || null;
  }

  setName(name) {
    this.name = name;
  }
}

export const useEditCampaignScript = () => {
  const { formatMessage } = useIntl();
  const scripts = useMemo(
    () => ({
      [EDIT_CAMPAIGN_SCRIPT.objective_type]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.objective_type,
        disable: true,
      }),
      [EDIT_CAMPAIGN_SCRIPT.target_roi]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.target_roi,
        label: formatMessage({ defaultMessage: "Mục tiêu ROI của sản phẩm" }),
        placeholder: formatMessage({
          defaultMessage: "Nhập mục tiêu ROI của sản phẩm",
        }),
      }),
      [EDIT_CAMPAIGN_SCRIPT.daily_budget]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.daily_budget,
        label: formatMessage({ defaultMessage: "Ngân sách hàng ngày" }),
        placeholder: formatMessage({ defaultMessage: "Tối thiểu 100000" }),
      }),
      [EDIT_CAMPAIGN_SCRIPT.name]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.name,
        label: formatMessage({ defaultMessage: "Tên chiến dịch" }),
        placeholder: formatMessage({ defaultMessage: "Nhập tên chiến dịch" }),
      }),
      [EDIT_CAMPAIGN_SCRIPT.auto_budget_increase]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.auto_budget_increase,
        label: formatMessage({ defaultMessage: "Tự động tăng ngân sách" }),
        placeholder: formatMessage({
          defaultMessage:
            "Cho phép ngân sách hàng ngày của bạn được tự động tăng lên để tối ưu hóa chiến dịch, giúp tăng doanh số bán hàng vào những ngày chiến dịch đạt ít nhất 90% mục tiêu ROI và đã sử dụng ít nhất 80% ngân sách. Ngân sách hàng ngày sẽ được đặt lại về mức ban đầu mỗi ngày.",
        }),
      }),

      [EDIT_CAMPAIGN_SCRIPT.schedule_start_time]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.schedule_start_time,
        placeholder: formatMessage({
          defaultMessage: "Chọn thời gian bắt đầu",
        }),
        disable: true,
      }),

      [EDIT_CAMPAIGN_SCRIPT.schedule_end_time]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.schedule_end_time,
        placeholder: formatMessage({ defaultMessage: "Chọn ngày và giờ" }),
        disable: true,
      }),

      [EDIT_CAMPAIGN_SCRIPT.schedule_timezone]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.schedule_timezone,
        label: formatMessage({ defaultMessage: "Múi giờ" }),
        placeholder: formatMessage({ defaultMessage: "Chọn múi giờ" }),
        disable: true,
      }),

      [EDIT_CAMPAIGN_SCRIPT.schedule_set_end_time]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.schedule_set_end_time,
        label: formatMessage({ defaultMessage: "Đặt thời gian kết thúc" }),
      }),

      [EDIT_CAMPAIGN_SCRIPT.set_promotion_day]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.set_promotion_day,
        label: formatMessage({ defaultMessage: "Bật ngày khuyến mãi" }),
      }),

      [EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule]: new TemplateField(
        {
          name: EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule,
          label: formatMessage({
            defaultMessage: "Sử dụng lịch ngày khuyến mãi của TikTok Shop",
          }),
        }
      ),

      [EDIT_CAMPAIGN_SCRIPT.custom_promotion_dates]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.custom_promotion_dates,
        placeholder: formatMessage({
          defaultMessage: "Ngày bắt đầu - Ngày kết thúc",
        }),
      }),

      [EDIT_CAMPAIGN_SCRIPT.promotion_day_roi_reduction]: new TemplateField({
        name: EDIT_CAMPAIGN_SCRIPT.promotion_day_roi_reduction,
        label: formatMessage({ defaultMessage: "ROI mục tiêu ngày khuyến mãi" }),
      }),

    }),
    [formatMessage]
  );
  return scripts;
};
