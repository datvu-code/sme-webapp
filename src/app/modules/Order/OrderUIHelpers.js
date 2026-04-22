import { FormattedMessage, defineMessages } from 'react-intl'
import React from 'react'
import client from '../../../apollo';
import query_sme_catalog_product_variant from '../../../graphql/query_sme_catalog_product_variant';
import query_scGetProductVariantByIds from '../../../graphql/query_scGetProductVariantByIds';
import query_sme_catalog_product_variant_order_list from '../../../graphql/query_sme_catalog_product_variant_order_list';
import query_sme_catalog_product_variant_order from '../../../graphql/query_sme_catalog_product_variant_order';
import { SOURCE } from './source';

const messagesHelperOrder = defineMessages({
    order_all: {
        defaultMessage: 'Tất cả'
    },
    order_new: {
        defaultMessage: 'Đơn hàng mới'
    },
    order_pending: {
        defaultMessage: 'Chờ duyệt'
    },
    waiting_for_packing: {
        defaultMessage: 'Chờ đóng gói'
    },
    waiting_for_the_goods: {
        defaultMessage: 'Chờ lấy hàng'
    },
    order_packing: {
        defaultMessage: 'Đang đóng gói'
    },
    order_creating: {
        defaultMessage: 'Đang tạo vận đơn'
    },
    order_shipped: {
        defaultMessage: 'Đã giao cho ĐVVC'
    },
    order_retry_ship: {
        defaultMessage: 'Giao hàng lại'
    },
    order_failed_delivery: {
        defaultMessage: 'Giao hàng thất bại'
    },
    order_completed: {
        defaultMessage: 'Hoàn thành'
    },
    order_cancelled: {
        defaultMessage: 'Huỷ'
    },
    order_other: {
        defaultMessage: 'Khác'
    },
    order_pack_error: {
        defaultMessage: 'Chuẩn bị hàng lỗi'
    },
    order_pack_lack: {
        defaultMessage: 'Thiếu hàng'
    },
    order_confirm_receive: {
        defaultMessage: 'Đã giao cho người mua'
    },
})

const STATUS_ORDER_DETAIL = {
    "": messagesHelperOrder.order_all,
    "CREATED": messagesHelperOrder.order_new,
    "PENDING": messagesHelperOrder.order_pending,
    "pending": messagesHelperOrder.waiting_for_packing,
    "packed": messagesHelperOrder.waiting_for_the_goods,
    "packing": messagesHelperOrder.order_packing,
    "creating": messagesHelperOrder.order_creating,
    "SHIPPED": messagesHelperOrder.order_shipped,
    "RETRY_SHIP": messagesHelperOrder.order_retry_ship,
    "FAILED_DELIVERY": messagesHelperOrder.order_failed_delivery,
    "COMPLETED": messagesHelperOrder.order_completed,
    "CANCELLED": messagesHelperOrder.order_cancelled,
    // "TO_RETURN": 'Đang xử lý hoàn',
    // "RETURNED": 'Trả hàng',
    "OTHER": messagesHelperOrder.order_other,
    "pack_error": messagesHelperOrder.order_pack_error,
    "pack_lack": messagesHelperOrder.order_pack_lack,
    "TO_CONFIRM_RECEIVE": messagesHelperOrder.order_confirm_receive
};

const messagesHelperPack = defineMessages({
    pending: {
        defaultMessage: 'Chờ duyệt '
    },
    waiting_for_packing: {
        defaultMessage: 'Chờ đóng gói'
    },
    wait_shipping_carrier: {
        defaultMessage: 'Chờ phân bổ ĐVVC'
    },
    packing: {
        defaultMessage: 'Đang đóng gói'
    },
    packed: {
        defaultMessage: 'Chờ lấy hàng'
    },
    shipped: {
        defaultMessage: 'Đã giao cho người mua '
    },
    shipping: {
        defaultMessage: 'Đã giao cho ĐVVC'
    },
    completed: {
        defaultMessage: 'Hoàn thành'
    },
    cancelled: {
        defaultMessage: 'Huỷ'
    },
    in_cancel: {
        defaultMessage: 'Chờ xử lý huỷ'
    },
    draft: {
        defaultMessage: 'Nháp'
    },
    other: {
        defaultMessage: 'Khác'
    },
})

const STATUS_ORDER_PACK = {
    "pending": messagesHelperPack.pending,
    "waiting_for_packing": messagesHelperPack.waiting_for_packing,
    "wait_shipping_carrier": messagesHelperPack.wait_shipping_carrier,
    "packing": messagesHelperPack.packing,
    "packed": messagesHelperPack.packed,
    "error_seller": messagesHelperPack.error_seller,
    "error_warehouse": messagesHelperPack.error_warehouse,
    "shipped": messagesHelperPack.shipped,
    "completed": messagesHelperPack.completed,
    "cancelled": messagesHelperPack.cancelled,
    "in_cancel": messagesHelperPack.in_cancel,
    "not_warehouse": messagesHelperPack.not_warehouse,
    "shipping": messagesHelperPack.shipping,
    "draft": messagesHelperPack.draft,
};

const ORDER_STATUS_TYPE = [
    {
        value: 1,
        label: "Đơn phát sinh hoàn trả",
    },
    {
        value: 0,
        label: "Đơn hàng thường",
    }
];

const RETURN_CANCEL_TYPE = [
    {
        value: 1,
        label: "Đơn hoàn",
    },
    {
        value: 2,
        label: "Đơn huỷ bất thường",
    }
];

const RETURN_TYPE = [
    {
        value: 1,
        label: "Đơn hoàn một phần",
    },
    {
        value: 0,
        label: "Đơn hoàn toàn phần",
    }
]; 

const PRICE_TYPE = [
    {
        value: 1,
        label: "Tổng giá trị đơn > 0",
    },
    {
        value: 0,
        label: "Tổng giá trị đơn = 0",
    }
]; 

const STATUS_ORDER = [
    {
        title: <FormattedMessage defaultMessage="Tất cả" />,
        status: '',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Chờ duyệt" />,
        status: 'PENDING',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Đóng gói" />,
        sub: [
            {
                status: 'pending',
                name: <FormattedMessage defaultMessage='Chờ đóng gói' />,
                default: true
            },
            {
                status: 'creating',
                name: <FormattedMessage defaultMessage='Đang tạo vận đơn' />,
            },
            {
                status: 'packing',
                name: <FormattedMessage defaultMessage='Đang đóng gói' />,
            },

            // {
            //     status: 'pack_lack',
            //     name: 'Thiếu hàng',
            // },
            // {
            //     status: 'pack_error',
            //     name: 'Chuẩn bị hàng lỗi',
            // }
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Chờ lấy hàng" />,
        status: 'packed',
        sub: []
    },

    {
        title: <FormattedMessage defaultMessage="Xử lý lỗi" />,
        sub: [
            {
                status: 'connector_channel_error',
                name: <FormattedMessage defaultMessage='Lỗi sàn TMĐT' />,
                default: true
            },
            {
                status: 'warehouse_error_code',
                name: <FormattedMessage defaultMessage='Lỗi kho' />,
            },
            {
                status: 'logistic_provider_error',
                name: <FormattedMessage defaultMessage='Lỗi ĐVVC' />,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Đang giao hàng" />,
        sub: [
            {
                status: 'SHIPPED',
                name: <FormattedMessage defaultMessage='Đã giao cho ĐVVC' />,
                default: true,

            },
            {
                status: 'TO_CONFIRM_RECEIVE',
                name: <FormattedMessage defaultMessage='Đã giao cho người mua' />,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Hoàn thành" />,
        status: 'COMPLETED',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage='Huỷ' />,
        status: 'CANCELLED',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage='Chưa có kho xử lý' />,
        status: 'NONE_MAP_WAREHOUSE',
        sub: []
    }
];
const OPTIONS_AFTER_SALE_TYPE = [{ label: 'Đơn mới', value: 0 }, { label: 'Gửi bù hàng', value: 1 }, { label: 'Đổi hàng lỗi', value: 2 }, { label: 'Đổi sản phẩm ', value: 3 }]
const OPTIONS_PROCESSING_DEADLINE = [{ label: 'Sắp hết hạn', value: 'expiring_soon' }, { label: 'Quá hạn ', value: 'expired' }]

const STATUS_PACK_MAIN_ORDER_TAB = [
    {
        title: <FormattedMessage defaultMessage="Tất cả" />,
        status: '',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Đơn nháp" />,
        status: 'draft',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Chờ duyệt" />,
        status: 'pending',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Đóng gói" />,
        sub: [
            {
                status: 'wait_shipping_carrier',
                name: <FormattedMessage defaultMessage='Chờ phân bổ ĐVVC' />,
            },
            {
                status: 'ready_to_ship',
                name: <FormattedMessage defaultMessage='Chờ đóng gói' />,
                default: true
            },
            {
                status: 'packing',
                name: <FormattedMessage defaultMessage='Đang đóng gói' />,
            },

        ]
    },
    {
        title: <FormattedMessage defaultMessage="Chờ lấy hàng" />,
        status: 'packed',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Xử lý lỗi" />,
        sub: [
            {
                status: 'connector_channel_error',
                name: <FormattedMessage defaultMessage='Lỗi sàn TMĐT' />,
                default: true
            },
            {
                status: 'warehouse_error',
                name: <FormattedMessage defaultMessage='Lỗi kho' />,
            },
            {
                status: 'logistic_provider_error',
                name: <FormattedMessage defaultMessage='Lỗi ĐVVC' />,
            },
            {
                status: 'pickup_retry',
                name: <FormattedMessage defaultMessage='Chưa tìm được tài xế' />,
            },
            {
                status: 'warning_not_packed',
                name: <FormattedMessage defaultMessage='Lỗi vận hành kho' />,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Đang giao hàng" />,
        sub: [
            {
                status: 'shipping',
                name: <FormattedMessage defaultMessage='Đã giao cho ĐVVC' />,
                default: true,

            },
            {
                status: 'shipped',
                name: <FormattedMessage defaultMessage='Đã giao cho người mua' />,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Hoàn thành" />,
        status: 'completed',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage='Huỷ' />,
        sub: [
            {
                status: 'in_cancel',
                name: <FormattedMessage defaultMessage='Chờ xử lý huỷ' />,

            },
            {
                status: 'cancelled',
                name: <FormattedMessage defaultMessage='Đã huỷ' />,
                default: true,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage='Chưa có kho xử lý' />,
        status: 'NONE_MAP_WAREHOUSE',
        sub: [
            {
                status: 'not_process_wh_1',
                name: <FormattedMessage defaultMessage='Chưa có kho nhận' />,

            },
            {
                status: 'not_process_wh_0',
                name: <FormattedMessage defaultMessage='Chưa cấu hình' />,
                default: true,
            }
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Thông tin vận đơn" />,
        sub: [
            {
                status: 'shipment_pending',
                name: <FormattedMessage defaultMessage='Chưa tạo vận đơn' />,
                default: true,

            },
            {
                status: 'shipment_creating',
                name: <FormattedMessage defaultMessage='Đang tạo vận đơn' />,
            },
            {
                status: 'shipment_loaded_shipment',
                name: <FormattedMessage defaultMessage='Đã tải vận đơn' />,
            },
        ]
    },
];

const STATUS_PACK_TAB = [
    {
        title: <FormattedMessage defaultMessage="Tất cả" />,
        status: '',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Đơn nháp" />,
        status: 'draft',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Chờ duyệt" />,
        status: 'pending',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Đóng gói" />,
        sub: [
            {
                status: 'ready_to_ship',
                name: <FormattedMessage defaultMessage='Chờ đóng gói' />,
                default: true
            },
            {
                status: 'packing',
                name: <FormattedMessage defaultMessage='Đang đóng gói' />,
            },

        ]
    },
    {
        title: <FormattedMessage defaultMessage="Chờ lấy hàng" />,
        status: 'packed',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Xử lý lỗi" />,
        sub: [
            {
                status: 'connector_channel_error',
                name: <FormattedMessage defaultMessage='Lỗi sàn TMĐT' />,
                default: true
            },
            {
                status: 'warehouse_error',
                name: <FormattedMessage defaultMessage='Lỗi kho' />,
            },
            {
                status: 'logistic_provider_error',
                name: <FormattedMessage defaultMessage='Lỗi ĐVVC' />,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Đang giao hàng" />,
        sub: [
            {
                status: 'shipping',
                name: <FormattedMessage defaultMessage='Đã giao cho ĐVVC' />,
                default: true,

            },
            {
                status: 'shipped',
                name: <FormattedMessage defaultMessage='Đã giao cho người mua' />,
            },
        ]
    },
    {
        title: <FormattedMessage defaultMessage="Hoàn thành" />,
        status: 'completed',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage='Huỷ' />,
        status: 'cancelled',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage='Chưa có kho xử lý' />,
        status: 'NONE_MAP_WAREHOUSE',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Thông tin vận đơn" />,
        sub: [
            {
                status: 'shipment_pending',
                name: <FormattedMessage defaultMessage='Chưa tạo vận đơn' />,
                default: true,

            },
            {
                status: 'shipment_creating',
                name: <FormattedMessage defaultMessage='Đang tạo vận đơn' />,
            },
            {
                status: 'shipment_loaded_shipment',
                name: <FormattedMessage defaultMessage='Đã tải vận đơn' />,
            },
        ]
    },
];

const STATUS_FAIL_DELIVERY_ORDER = [
    {
        title: <FormattedMessage defaultMessage="Tất cả" />,
        status: '',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Giao hàng thất bại" />,
        status: 'delivery_fail',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Thất lạc & hư hỏng" />,
        status: 'delivery_lost',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Huỷ trước khi giao ĐVVC" />,
        status: 'delivery_cancel',
        sub: []
    },
    {
        title: <FormattedMessage defaultMessage="Huỷ khi đang đóng gói" />,
        status: 'delivery_packing_cancel',
        sub: []
    },
];

const RETURN_PROCESS_STATUS = [
    {
        value: 'returning',
        label: <FormattedMessage defaultMessage='Đang trở về' />
    },
    {
        value: 'returned_logistic',
        label: <FormattedMessage defaultMessage='ĐVVC đã giao-chưa xử lý' />
    },
    {
        value: 'returned_wh',
        label: <FormattedMessage defaultMessage='Kho đã nhận-chưa xử lý' />
    },
    {
        value: 'processed',
        label: <FormattedMessage defaultMessage='Đã xử lý' />
    },
];

const messagesSourceOrder = defineMessages({
    [SOURCE.MANUAL]: {
        defaultMessage: 'Đơn thủ công'
    },
    [SOURCE.PLATFORM]: {
        defaultMessage: 'Đơn từ sàn'
    },
})

const OPTIONS_SOURCE_ORDER = [
    { value: SOURCE.PLATFORM, label: messagesSourceOrder[SOURCE.PLATFORM], path: '/orders/list', authKey: 'order_list_view_reload' },
    { value: SOURCE.MANUAL, label: messagesSourceOrder[SOURCE.MANUAL], path: '/orders/list', authKey: 'order_list_view_reload' },
    { value: 'create-pos', label: { id: 'order.create_pos', defaultMessage: 'Đơn POS' }, path: '/order-sales-person/create-pos', authKey: 'order_pos' },
    { value: 'list-order', label: { id: 'order.list_order', defaultMessage: 'Đơn của tôi' }, path: '/order-sales-person/list-order', authKey: 'order_sales_person_list_view' },
    { value: 'history', label: { id: 'order.history', defaultMessage: 'Lịch sử' }, path: '/orders/list-history', authKey: 'order_list_history_view' },
];

const OPTIONS_ORDER = [
    { value: 0, label: 'Đơn không có thay đổi' },
    { value: 1, label: 'Đơn có thay đổi' },
];

const OPTIONS_ORDER_TYPE = [
    { value: "normal", label: 'Đơn thường' },
    { value: "gsgn", label: 'Đơn gói sẵn giao nhanh' },
    { value: "pre_order", label: 'Đơn đặt trước' },
];

const OPTION_IS_PAID = [
    { value: 1, label: 'Đã thanh toán' },
    { value: 0, label: 'Chưa thanh toán' },
    { value: 2, label: 'Thanh toán một phần' },
]

const PRICE_IN_ORDER_OPTION = [
    { value: 0, label: 'Bán cao hơn giá vốn' },
    { value: 1, label: 'Bán thấp hơn giá vốn' },
];

const ERP_STATUS = [
    { value: 0, label: 'Chưa đẩy sang hệ thống ERP' },
    { value: 1, label: 'UpS đang xử lý' },
    { value: 4, label: 'ERP Đang xử lý' },
    { value: 2, label: 'Đẩy sang thành công' },
    { value: 3, label: 'Đẩy sang thất bại' },
];

const TRANSACTION_STATUS = {
    PAID: 'paid',
    PENDING: 'pending',
    FAIL: 'fail',
    CANCEL: 'cancel'
};

const STATUS_PAYMENT = [
    { value: 0, label: "Chưa thanh toán", color: '#C5C5C5' },
    { value: 1, label: "Đã thanh toán", color: '#0A9900' },
    { value: 2, label: "Thanh toán 1 phần", color: '#CC8A00' },
]

const PAYMENT_METHOD = {
    MANUAL: 'manual',
    SEPAY: 'sepay',
    NAPAS: 'napas',
}

const queryGetSmeProductVariants = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_sme_catalog_product_variant,
        variables: {
            where: {
                id: { _in: ids?.filter(Boolean) },
            },
        },
        fetchPolicy: "network-only",
    });

    return data?.sme_catalog_product_variant || [];
}

const queryGetSmeProductVariantsOrderDetail = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_sme_catalog_product_variant_order,
        variables: {
            where: {
                id: { _in: ids?.filter(Boolean) },
            },
        },
        fetchPolicy: "network-only",
    });

    return data?.sme_catalog_product_variant || [];
}

const queryGetSmeProductVariantsOrderList = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_sme_catalog_product_variant_order_list,
        variables: {
            where: {
                id: { _in: ids?.filter(Boolean) },
            },
        },
        fetchPolicy: "network-only",
    });

    return data?.sme_catalog_product_variant || [];
}

const queryGetScProductVariants = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_scGetProductVariantByIds,
        variables: {
            ids: ids,
        },
        fetchPolicy: "network-only",
    });
    return data?.scGetProductVariantByIds.variants || [];
}
const PATTERN_URL = /((([A-Za-z]{3,9}:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?)/

const TYPE_ORDER = 1;
const TYPE_RETURN = 2;
const TYPE_FAIL_DELIVERY = 3;
const TYPE_ORDER_MANUAL = 4;
const TYPE_MY_ORDER = 5;
const TYPE_APPROVE_ORDER = 6;
const TYPE_OLD_ORDER = 7;
const TYPE_ORDER_EXPORT_HISTORY = 8;
const TYPE_ORDER_PAYMENT_EXPORT = 9;

const OPTIONS_SESSION_PICKUP = [
    { value: '1', label: 'Kiện đã trong danh sách' },
    { value: '0', label: 'Kiện chưa trong danh sách' },
];

const OPTIONS_TYPE_PARCEL = [
    {
        value: 1,
        label: "Sản phẩm đơn lẻ (Số lượng 1)"
    },
    {
        value: 5,
        label: 'Có ghi chú người bán'
    },
    {
        value: 2,
        label: "Sản phẩm đơn lẻ (Số lượng nhiều)",
    },
    {
        value: 6,
        label: 'Có ghi chú người mua'
    },
    {
        value: 4,
        label: 'Có sản phẩm quà tặng'
    },
    {
        value: 3,
        label: "Nhiều sản phẩm"
    },
    {
        value: 7,
        label: "Không có sản phẩm quà tặng"
    },
];

const OPTIONS_SESSION_HANDOVER = [
    {
        value: 1,
        label: "Kiện đã bàn giao ĐVVC"

    },
    {
        value: 2,
        label: "Kiện chưa bàn giao ĐVVC"

    }
]
const OPTIONS_MAP_SME = [
    {
        value: '0',
        label: 'Kiện hàng chưa liên kết kho'
    },
    {
        value: '1',
        label: 'Kiện hàng đã liên kết kho'
    },
];

const OPTIONS_PRINT_STATUS = [
    {
        value: "!1",
        label: "Chưa in vận đơn"
    },
    {
        value: 1,
        label: "Đã in vận đơn"
    },
    {
        value: "!2",
        label: "Chưa in phiếu xuất kho"
    },
    {
        value: 2,
        label: "Đã in phiếu xuất kho"
    },
    {
        value: "!4",
        label: "Chưa in biên bản bàn giao"
    },
    {
        value: 4,
        label: "Đã in biên bản bàn giao"
    }
];

const optionsSearch = [
    {
        value: "ref_order_id",
        label: "Mã đơn hàng"
    },
    {
        value: "tracking_number",
        label: "Mã vận đơn"
    },
    {
        value: "sku",
        label: "SKU hàng hoá sàn"
    },
    {
        value: "product_name",
        label: "Tên sản phẩm"
    },
    {
        value: "utm",
        label: "UTM"
    },
    {
        value: "system_package_number",
        label: "Mã kiện hàng"
    }
];

const optionsSearchByTimes = [
    {
        value: "order_at",
        label: "Thời gian tạo đơn hàng"
    },
    {
        value: "paid_at",
        label: "Thời gian thanh toán"
    },
    {
        value: "shipped_at",
        label: "Thời gian ĐVVC lấy hàng"
    },
    {
        value: "tts_expired",
        label: "Hạn xử lý"
    },
    {
        value: "payment_due_date_at",
        label: "Hạn thanh toán"
    },
];

export {
    PRICE_TYPE,
    RETURN_TYPE,
    STATUS_PACK_TAB,
    STATUS_PACK_MAIN_ORDER_TAB,
    PATTERN_URL,
    OPTIONS_AFTER_SALE_TYPE,
    STATUS_ORDER,
    OPTIONS_PROCESSING_DEADLINE,
    STATUS_ORDER_DETAIL,
    STATUS_ORDER_PACK,
    STATUS_FAIL_DELIVERY_ORDER,
    messagesHelperOrder,
    OPTIONS_SOURCE_ORDER,
    OPTIONS_ORDER,
    PRICE_IN_ORDER_OPTION,
    ORDER_STATUS_TYPE,
    RETURN_CANCEL_TYPE,
    TYPE_ORDER,
    TYPE_RETURN,
    TYPE_FAIL_DELIVERY,
    TYPE_ORDER_MANUAL,
    TYPE_MY_ORDER,
    TYPE_APPROVE_ORDER,
    TYPE_OLD_ORDER,
    TYPE_ORDER_EXPORT_HISTORY,
    TYPE_ORDER_PAYMENT_EXPORT,
    RETURN_PROCESS_STATUS,
    TRANSACTION_STATUS,
    STATUS_PAYMENT,
    PAYMENT_METHOD,
    queryGetSmeProductVariants,
    queryGetSmeProductVariantsOrderDetail,
    queryGetScProductVariants,
    queryGetSmeProductVariantsOrderList,
    OPTIONS_ORDER_TYPE,
    OPTION_IS_PAID,
    ERP_STATUS,
    OPTIONS_SESSION_PICKUP,
    optionsSearchByTimes,
    optionsSearch,
    OPTIONS_PRINT_STATUS,
    OPTIONS_MAP_SME,
    OPTIONS_SESSION_HANDOVER,
    OPTIONS_TYPE_PARCEL
};

const getPackPermissionEditableOrder = (pack_status) => {
    if (pack_status == "draft") return "order_edit_pack_status_draft"
    if (pack_status == null) return "order_edit_pack_status_null"
    if (pack_status == "pending") return "order_edit_pack_status_pending"
    if (pack_status == "packing") return "order_edit_pack_status_packing"
    if (pack_status == "packed") return "order_edit_pack_status_packed"
    return "--"
}
export const check_permission_edit_order_with_pack_status = (user, pack_status) => {
    const packPermission = getPackPermissionEditableOrder(pack_status)
    const isUserHasPermission = !user?.is_subuser || user?.permissions?.includes(packPermission)
    return isUserHasPermission
}


const getPackPermissionCancelableOrder = (pack_status) => {
    if (pack_status == "draft") return "order_cancel_pack_status_draft"
    if (pack_status == null) return "order_cancel_pack_status_null"
    if (pack_status == "pending") return "order_cancel_pack_status_pending"
    if (pack_status == "packing") return "order_cancel_pack_status_packing"
    if (pack_status == "packed") return "order_cancel_pack_status_packed"
    return "--"
}
export const check_permission_cancel_order_with_pack_status = (user, pack_status) => {
    const packPermission = getPackPermissionCancelableOrder(pack_status)
    const isUserHasPermission = !user?.is_subuser || user?.permissions?.includes(packPermission)
    return isUserHasPermission
}