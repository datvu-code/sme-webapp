import React from "react";
import { FormattedMessage } from "react-intl";

export const PACKED = 'packed';
export const PACKING = 'packing';
export const READY_TO_SHIP = 'ready_to_ship';

export const STATUS = [
    {
        title: <FormattedMessage defaultMessage="Chờ đóng gói" />,
        status: READY_TO_SHIP
    },
    {
        title: <FormattedMessage defaultMessage="Đang đóng gói" />,
        status: PACKING
    },
    {
        title: <FormattedMessage defaultMessage="Chờ lấy hàng" />,
        status: PACKED
    }
]

export const NOT_ERROR = 'not_error';
export const WAIT_SHIPPING_CARRIER = 'wait_shipping_carrier';
export const CONNECTOR_CHANNEL_ERROR = 'connector_channel_error';
export const WAREHOUSE_ERROR = 'warehouse_error';
export const NOT_DOCUMENT = 'not_document';
export const PICKUP_RETRY = 'pickup_retry';

export const STATUS_ORDER = [
    {
        title: <FormattedMessage defaultMessage="Đơn hợp lệ" />,
        value: [NOT_ERROR]
    },
    {
        title: <FormattedMessage defaultMessage="Chờ phân bổ ĐVVC" />,
        value: WAIT_SHIPPING_CARRIER
    },
    {
        title: <FormattedMessage defaultMessage="Lỗi sàn TMĐT" />,
        value: [CONNECTOR_CHANNEL_ERROR]
    },
    {
        title: <FormattedMessage defaultMessage="Lỗi kho" />,
        value: [WAREHOUSE_ERROR]
    },
    {
        title: <FormattedMessage defaultMessage="Chưa có vận đơn" />,
        value: NOT_DOCUMENT
    },
    {
        title: <FormattedMessage defaultMessage="Chưa tìm được tài xế" />,
        value: PICKUP_RETRY
    },
];

// constants
export const PRODUCT_NAME = 'product_name';
export const SKU = 'sku';
export const REF_ORDER_ID = 'ref_order_id';
export const SYSTEM_PACKAGE_NUMBER = 'system_package_number';
export const TRACKING_NUMBER = 'tracking_number';
export const PRINT_CODE_XK = 'print_code_xk';
export const PRINT_CODE = 'print_code';

// options
export const OPTIONS_SEARCH = [
    {
        label: <FormattedMessage defaultMessage="Tên sản phẩm" />,
        value: PRODUCT_NAME,
        labelText: 'Tên sản phẩm'
    },
    {
        label: <FormattedMessage defaultMessage="SKU hàng hóa sàn" />,
        value: SKU,
        labelText: 'SKU hàng hóa sàn'
    },
    {
        label: <FormattedMessage defaultMessage="Mã đơn hàng" />,
        value: REF_ORDER_ID,
        labelText: 'Mã đơn hàng'
    },
    {
        label: <FormattedMessage defaultMessage="Mã kiện hàng" />,
        value: SYSTEM_PACKAGE_NUMBER,
        labelText: 'Mã kiện hàng'
    },
    {
        label: <FormattedMessage defaultMessage="Mã phiếu xuất kho" />,
        value: PRINT_CODE_XK,
        labelText: 'Mã phiếu xuất kho'
    },
    {
        label: <FormattedMessage defaultMessage="Mã phiếu đóng gói" />,
        value: PRINT_CODE,
        labelText: 'Mã phiếu đóng gói'
    },
];

// các search_type cho phép nhập nhiều giá trị (split bằng , hoặc space)
export const MULTI_VALUE_SEARCH_TYPES = [
    REF_ORDER_ID,
    TRACKING_NUMBER,
    SKU,
    SYSTEM_PACKAGE_NUMBER,
];

export const ORDER_AT = 'order_at';
export const LAST_WH_EXPORTED_AT = 'last_wh_exported_at';
export const TTS_EXPIRED = 'tts_expired';

export const OPTION_ORDER_BY = [
    {
        value: ORDER_AT,
        label: <FormattedMessage defaultMessage="Thời gian đặt hàng" />
    },
    {
        value: LAST_WH_EXPORTED_AT,
        label: <FormattedMessage defaultMessage="Thời gian xuất kho" />
    },
    {
        value: TTS_EXPIRED,
        label: <FormattedMessage defaultMessage="Hạn giao hàng" />
    },
];

export const OPTIONS_TYPE_PARCEL = [
    {
        value: 1,
        label: <FormattedMessage defaultMessage="Sản phẩm đơn lẻ (Số lượng 1)" />,
        note: <FormattedMessage defaultMessage="Những đơn hàng có 1 sản phẩm và bán số lượng là 1." />
    },
    {
        value: 2,
        label: <FormattedMessage defaultMessage="Sản phẩm đơn lẻ (Số lượng nhiều)" />,
        note: <FormattedMessage defaultMessage="Những đơn hàng có 1 sản phẩm và bán số lượng nhiều." />
    },
    {
        value: 3,
        label: <FormattedMessage defaultMessage="Nhiều sản phẩm" />,
        note: <FormattedMessage defaultMessage="Những đơn hàng có nhiều sản phẩm trong đơn." />
    },
    {
        value: 4,
        label: <FormattedMessage defaultMessage="Có sản phẩm quà tặng" />,
    },

    {
        value: 5,
        label: <FormattedMessage defaultMessage="Có ghi chú người bán" />,
    },
    {
        value: 6,
        label: <FormattedMessage defaultMessage="Có ghi chú người mua" />,
    },
]

// ===== Print Status Constants =====
export const NOT_PRINTED_SHIPPING_LABEL = '!1';
export const PRINTED_SHIPPING_LABEL = 1;

export const NOT_PRINTED_WAREHOUSE_EXPORT = '!2';
export const PRINTED_WAREHOUSE_EXPORT = 2;

export const NOT_PRINTED_PICKING_LIST = '!16';
export const PRINTED_PICKING_LIST = 16;


// ===== Options =====
export const SHIPPING_LABEL_PRINT_STATUS = [
    {
        value: NOT_PRINTED_SHIPPING_LABEL,
        label: <FormattedMessage defaultMessage="Chưa in vận đơn" />
    },
    {
        value: PRINTED_SHIPPING_LABEL,
        label: <FormattedMessage defaultMessage="Đã in vận đơn" />
    }
];

export const WAREHOUSE_EXPORT_PRINT_STATUS = [
    {
        value: NOT_PRINTED_WAREHOUSE_EXPORT,
        label: <FormattedMessage defaultMessage="Chưa in phiếu xuất kho" />
    },
    {
        value: PRINTED_WAREHOUSE_EXPORT,
        label: <FormattedMessage defaultMessage="Đã in phiếu xuất kho" />
    }
];

export const PICKING_LIST_PRINT_STATUS = [
    {
        value: NOT_PRINTED_PICKING_LIST,
        label: <FormattedMessage defaultMessage="Chưa in phiếu nhặt hàng" />
    },
    {
        value: PRINTED_PICKING_LIST,
        label: <FormattedMessage defaultMessage="Đã in phiếu nhặt hàng" />
    }
];