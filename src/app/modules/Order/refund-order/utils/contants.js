import { FormattedMessage } from 'react-intl';
import React from 'react';

const STATUS_ORDER_REFUND_MAPPED = {
  "NOT_PROCESS_WH": 0,
  "PROCESS_WH_NONE": 1,
  "PROCESS_WH_PART": 2,
  "PROCESS_WH_FULL": 3,
};

const STATUS_ORDER_REFUND = [
  {
    title: <FormattedMessage defaultMessage="Tất cả" />,
    value: null,
    sub: []
  },
  {
    title: <FormattedMessage defaultMessage="Đã xử lý trả hàng" />,
    value: null,
    sub: [
      {
        title: <FormattedMessage defaultMessage="Không nhập kho" />,
        value: "PROCESS_WH_NONE",
      },
      {
        title: <FormattedMessage defaultMessage="Nhập kho một phần" />,
        value: "PROCESS_WH_PART",
      },
      {
        title: <FormattedMessage defaultMessage="Nhập kho toàn bộ" />,
        value: "PROCESS_WH_FULL",
      },
    ],
  },
  {
    title: <FormattedMessage defaultMessage="Chưa xử lý trả hàng" />,
    value: "NOT_PROCESS_WH",
    sub: [],
  },
];

const SEARCH_DATE_OPTIONS = [
  { value: 'order_at', label: <FormattedMessage defaultMessage="Thời gian tạo đơn" /> },
  { value: 'reverse_request_time', label: <FormattedMessage defaultMessage="Thời gian tạo hoàn" /> },
  { value: 'return_processing_time', label: <FormattedMessage defaultMessage="Thời gian xử lý trả hàng" /> },
  { value: 'dispute_deadline', label: <FormattedMessage defaultMessage="Hạn khiếu nại" /> },
  { value: 'returned_time', label: <FormattedMessage defaultMessage="Thời gian trở về" /> },
];

const STATUS_ORDER = [
  {
    title: <FormattedMessage defaultMessage="Yêu cầu hoàn" />,
    value: "REQUESTED",
    sub: [],
  },
  {
    title: "Đang xử lý",
    value: ["PROCESSING", "SELLER_DISPUTE", "JUDGING"],
    sub: [
      {
        title: <FormattedMessage defaultMessage="Đang xử lý hoàn" />,
        value: "PROCESSING",
        default: true,
      },
      {
        title: <FormattedMessage defaultMessage="Đang khiếu nại" />,
        value: "SELLER_DISPUTE",
      },
      {
        title: <FormattedMessage defaultMessage="Sàn đang xem xét" />,
        value: "JUDGING",
      },
    ],
  },
  {
    title: <FormattedMessage defaultMessage="Đồng ý hoàn" />,
    value: "ACCEPTED",
    sub: [],
  },
  {
    title: <FormattedMessage defaultMessage="Hoàn tiền thành công" />,
    value: "REFUND_PAID",
    sub: [],
  },
  {
    title: <FormattedMessage defaultMessage="Huỷ yêu cầu" />,
    value: "CANCELLED",
    sub: [],
  },
  {
    title: <FormattedMessage defaultMessage="Sàn đóng yêu cầu" />,
    value: "CLOSED",
    sub: [],
  },
];

const STATUS_ORDER_FAIL = [
  {
    title: <FormattedMessage defaultMessage="Thất lạc & hư hỏng" />,
  },
  {
    title: <FormattedMessage defaultMessage="Huỷ trước khi giao ĐVVC" />,
  },
];

const STATUS_WAREHOUSING = [
  {
    value: 0,
    label: <FormattedMessage defaultMessage="Chưa xử lý" />,
  },
  {
    value: 1,
    label: <FormattedMessage defaultMessage="Không nhập kho" />,
  },
  {
    value: 2,
    label: <FormattedMessage defaultMessage="Nhập kho một phần" />,
  },
  {
    value: 3,
    label: <FormattedMessage defaultMessage="Nhập kho toàn bộ" />,
  },
];

const RETURN_TYPES = [
  {
    value: "1",
    label: <FormattedMessage defaultMessage="Sản phẩm" />,
  },
  {
    value: "2",
    label: <FormattedMessage defaultMessage="Xử lý đơn hàng" />,
  },
  {
    value: "3",
    label: <FormattedMessage defaultMessage="Đơn vị vận chuyển" />,
  },
];

const TAB_STATUS = [
  { key: "/orders/refund-order", title: <FormattedMessage defaultMessage="Đơn hoàn" /> },
  { key: "/orders/fail-delivery-order", title: <FormattedMessage defaultMessage="Huỷ bất thường" /> },
];

const RETURN_PROCESS_RETURN_TYPE = {
  RETURN: 1,
  CANCEL: 2,
};

const RETURN_PROCESS_IMPORT_TYPE = {
  NONE_ACTION: 1,
  IMPORT_ACTION: 2,
};



const DISPUTE_IN_PROGRESS = 'in_progress';   // Đang khiếu nại
const DISPUTE_NOT_ALLOWED = 'not_allowed';   // Không khiếu nại
const DISPUTE_SUCCESS = 'success';       // Khiếu nại thành công
const DISPUTE_FAILED = 'failed';        // Khiếu nại thất bại

const DISPUTE_STATUS = [
  {
    value: DISPUTE_IN_PROGRESS,
    label: <FormattedMessage defaultMessage="Đang khiếu nại" />,
  },
  {
    value: DISPUTE_NOT_ALLOWED,
    label: <FormattedMessage defaultMessage="Không khiếu nại" />,
  },
  {
    value: DISPUTE_SUCCESS,
    label: <FormattedMessage defaultMessage="Khiếu nại thành công" />,
  },
  {
    value: DISPUTE_FAILED,
    label: <FormattedMessage defaultMessage="Khiếu nại thất bại" />,
  },
]

const DISPUTE_STATUS_NOT_DISPUTE = 'not_dispute';

const DISPUTE_STATUS_OPTIONS = [
  {
    value: DISPUTE_STATUS_NOT_DISPUTE,
    label: <FormattedMessage defaultMessage="Chưa khiếu nại" />,
  },
  ...DISPUTE_STATUS
]

const DISPUTE_EXPIRING_SOON = [
  {
    value: 1,
    label: <FormattedMessage defaultMessage="Sắp hết hạn khiếu nại" />,
  },
  {
    value: 0,
    label: <FormattedMessage defaultMessage="Chưa khiếu nại" />,
  },
]

const DISPUTE_DEADLINE_STATUS_EXPIRED = 'expired';
const DISPUTE_DEADLINE_STATUS_AVAILABLE = 'available';

const DISPUTE_DEADLINE_STATUS = [
  {
    value: DISPUTE_DEADLINE_STATUS_EXPIRED,
    label: <FormattedMessage defaultMessage="Hết hạn khiếu nại" />,
  },
  {
    value: DISPUTE_DEADLINE_STATUS_AVAILABLE,
    label: <FormattedMessage defaultMessage="Có thể khiếu nại" />,
  }
]  // Trạng thái hạn khiếu nại

const DAMAGED_STATUS_NOT_DAMAGED = 0;
const DAMAGED_STATUS_DAMAGED = 1;

const DAMAGED_STATUS = [
  {
    value: DAMAGED_STATUS_DAMAGED,
    label: <FormattedMessage defaultMessage="Thiệt hại" />,
  },
  {
    value: DAMAGED_STATUS_NOT_DAMAGED,
    label: <FormattedMessage defaultMessage="Không thiệt hại" />,
  }
]

const REASON_DISPUTE_FAIL_DETAIL = [
  {
    value: "invalid_packing_video",
    label: <FormattedMessage defaultMessage="Video đóng hàng không hợp lệ" />,
  },
  {
    value: "tiktok_policy_no_gift_compensation",
    label: <FormattedMessage defaultMessage="Chính sách TikTok Shop không đền bù quà tặng" />,
  },
  {
    value: "partial_return_order",
    label: <FormattedMessage defaultMessage="Đơn hoàn một phần" />,
  },
  {
    value: "dispute_expired",
    label: <FormattedMessage defaultMessage="Quá hạn khiếu nại" />,
  },
  {
    value: "manufacturer_defect",
    label: <FormattedMessage defaultMessage="Hàng lỗi do nhà sản xuất" />,
  },
  {
    value: "warehouse_missed_return_deadline",
    label: <FormattedMessage defaultMessage="Kho lỡ hạn trả hàng lại cho người mua" />,
  },
  {
    value: "invalid_unboxing_video",
    label: <FormattedMessage defaultMessage="Video khui hàng không hợp lệ" />,
  },
  {
    value: "platform_determined_item_intact",
    label: <FormattedMessage defaultMessage="Sàn nhận thấy sản phẩm còn nguyên vẹn" />,
  },
];

// Dispute priority filter options (used in advanced filters)
const NEAR_DISPUTE_DEADLINES_OPTIONS = [
  { label: "Hết hạn sau 1 ngày", value: 1 },
  { label: "Hết hạn sau 2 ngày", value: 2 },
];



export {
  SEARCH_DATE_OPTIONS,
  STATUS_ORDER_REFUND,
  RETURN_PROCESS_IMPORT_TYPE,
  RETURN_PROCESS_RETURN_TYPE,
  STATUS_ORDER,
  STATUS_ORDER_FAIL,
  STATUS_WAREHOUSING,
  RETURN_TYPES,
  TAB_STATUS,
  STATUS_ORDER_REFUND_MAPPED,
  DISPUTE_IN_PROGRESS,
  DISPUTE_NOT_ALLOWED,
  DISPUTE_SUCCESS,
  DISPUTE_FAILED,
  DISPUTE_STATUS,
  DISPUTE_EXPIRING_SOON,
  DISPUTE_DEADLINE_STATUS,
  DISPUTE_DEADLINE_STATUS_EXPIRED,
  DISPUTE_DEADLINE_STATUS_AVAILABLE,
  DAMAGED_STATUS,
  DAMAGED_STATUS_NOT_DAMAGED,
  DAMAGED_STATUS_DAMAGED,
  REASON_DISPUTE_FAIL_DETAIL,
  DISPUTE_STATUS_OPTIONS,
  NEAR_DISPUTE_DEADLINES_OPTIONS,
};