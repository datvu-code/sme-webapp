export const OBJECT_CAMPAIGN_TYPE_PRODUCT = "PRODUCT";
export const OBJECT_CAMPAIGN_TYPE_LIVE = "LIVE";
export const TYPE_TIKTOK_GMV_MAX = "GMV_MAX";

export const SCHEDULE_START_END = "SCHEDULE_START_END";
export const SCHEDULE_FROM_NOW = "SCHEDULE_FROM_NOW";

export const TYPE_CAMPAIGN_OPTION = [
  {
    label: "Tất cả",
    value: 0,
  },
  {
    label: "Product GMV max",
    value: OBJECT_CAMPAIGN_TYPE_PRODUCT,
  },
  {
    label: "Live GMV max",
    value: OBJECT_CAMPAIGN_TYPE_LIVE,
  },
];

export const TYPE_CAMPAIGN_HISTORY_OPTION = [
  {
    label: "Product GMV max",
    value: OBJECT_CAMPAIGN_TYPE_PRODUCT,
  },
  {
    label: "Live GMV max",
    value: OBJECT_CAMPAIGN_TYPE_LIVE,
  },
];

export const MEASURE_OPTION = [
  {
    code: "cost",
    label: "Chi phí",
    axis: "left",
    suffix: "VND",
    tooltip:
      "Tổng số tiền ước tính đã chi tiêu cho quảng cáo trong suốt lịch trình.",
  },
  {
    code: "gross_revenue",
    label: "Doanh thu gộp",
    suffix: "VND",
    axis: "left",
    tooltip:
      "Tổng doanh thu gộp của các đơn hàng của gian được ghi nhận cho kế hoạch quảng cáo. Đây là số tiền mà người dùng trả, cộng với tất cả các khoản trợ giá của gian đã được cung cấp cho người dùng.",
  },

  {
    code: "roi",
    label: "ROI",
    axis: "right",
    tooltip:
      "Tổng lợi tức đầu tư (ROI) từ tất cả các đơn hàng của gian được ghi nhận cho kế hoạch quảng cáo.",
  },
  {
    code: "acos",
    label: "ACOS",
    axis: "left",
    unit: "%",
    tooltip:
      "Chỉ số đo lường hiệu quả trực tiếp của chi tiêu quảng cáo so với doanh thu mà quảng cáo mang lại. Được tính bằng cách lấy chi phí chia cho Doanh thu gộp.",
  },
  {
    code: "cir",
    label: "CIR",
    axis: "right",
    unit: "%",
    tooltip:
      "Chỉ số đo lường chi phí quảng cáo trên tổng doanh thu được ghi nhận của toàn bộ gian hàng. Được tính bằng cách lấy chi phí chia cho tổng doanh thu của gian.",
  },
  {
    code: "orders",
    label: "Đơn hàng",
    axis: "right",
    tooltip:
      "Số lượng đơn hàng SKU riêng lẻ đã hoàn tất trong chiến dịch GMV Max.",
  },

  {
    code: "cost_per_order",
    label: "Chi phí mỗi đơn hàng",
    axis: "right",
    suffix: "VND",
    tooltip:
      "Chi phí trung bình phải trả cho mỗi đơn hàng đã đặt, được tính bằng cách lấy tổng chi phí quảng cáo chia cho số lượng đơn hàng phát sinh trong lịch trình quảng cáo.",
  },
];

export const OBJECTIVE_TYPE_OPTION = [
  {
    value: OBJECT_CAMPAIGN_TYPE_PRODUCT,
    title: "Quảng bá sản phẩm",
    desc: "Tối đa hóa doanh số sản phẩm của bạn bằng hình ảnh và video.",
  },
  {
    value: OBJECT_CAMPAIGN_TYPE_LIVE,
    title: "Quảng bá LIVE",
    desc:
      "Tăng tối đa doanh số sản phẩm trong buổi phát trực tiếp theo thời gian thực.",
  },
];

// Budget validation constants
export const BUDGET_MIN = 100000; // Ngân sách tối thiểu (đ)
export const BUDGET_MAX = 99999999900; // Ngân sách tối đa (đ)

// ROI validation constants
export const ROI_MIN = 0.1; // ROI mục tiêu tối thiểu
export const ROI_MAX = 20; // ROI mục tiêu tối đa

// Bulk Edit Field Names - Constants để dùng lại trong toàn bộ module
export const BULK_EDIT_FIELDS = {
  NAME: "name",
  BUDGET: "budget",
  TARGET_ROI: "target_roi",
  PROMOTION_DATE: "promotion_date",
  AUTO_INCREASE_BUDGET: "auto_increase_budget",
  REF_ID: "ref_id",
};

export const SYNC_STATUS_OPTION = [
  {
    label: "Tất cả",
    value: 0,
  },
  {
    label: "Đồng bộ lỗi",
    value: 2,
  },
  {
    label: "Đã đồng bộ",
    value: 1,
  },
];

export const UPDATED_BY_OPTION = [
  {
    label: "Tất cả",
    value: 0,
  },
  {
    label: "Tự động",
    value: "system",
  },
  {
    label: "Thủ công",
    value: "manual",
  },
];

export const tiktok = "tiktok";
export const LOGO_MAP = {
  [tiktok]: "/media/logo_tiktok.png",
};
