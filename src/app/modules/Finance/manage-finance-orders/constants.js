import { FormattedMessage, defineMessages } from 'react-intl'
import React from 'react'

const messagesSourceOrder = defineMessages({
    manual: {
        defaultMessage: 'Đơn thủ công'
    },
    platform: {
        defaultMessage: 'Đơn từ sàn'
    },
})

const OPTIONS_SOURCE_ORDER = [
    { value: 'manual', label: messagesSourceOrder.manual },
    { value: 'platform', label: messagesSourceOrder.platform },
];


const defineTextTabSeller = defineMessages({
    all: {
        defaultMessage: 'Tất cả'
    },
    not_exported_bill: {
        defaultMessage: "Chưa xuất hóa đơn"
    },
    exported_bills: {
        defaultMessage: "Chờ cấp mã"
    },
    has_code_cqt: {
        defaultMessage: "Đã cấp mã"
    },
    has_invoice_canceled: {
        defaultMessage: "Đã hủy"
    },
    not_has_vat: {
        defaultMessage: "Chưa có VAT"
    },
    need_export: {
        defaultMessage: "Hoá đơn cần xuất"
    },
    adjust_invoice: {
        defaultMessage: "Hoá đơn điều chỉnh"
    },
    replacement_invoice: {
        defaultMessage: 'Hoá đơn thay thế'
    },
    rejected_invoice: {
        defaultMessage: 'Hoá đơn bị từ chối'
    },
    need_adjust: {
        defaultMessage: "Hoá đơn cần điều chỉnh"
    },
    need_replace: {
        defaultMessage: "Hoá đơn cần thay thế"
    },
})

const defineTextTabReturn = defineMessages({
    all: {
        defaultMessage: 'Tất cả'
    }
})

const defineTextStatusOrder = defineMessages({
    not_exported_bill: {
        defaultMessage: 'Chưa xuất hóa đơn'
    },
    exported_bills: {
        defaultMessage: 'Chờ cấp mã'
    },
    has_code_cqt: {
        defaultMessage: 'Đã cấp mã'
    },
    has_invoice_canceled: {
        defaultMessage: 'Đã hủy'
    }

})

const STATUS_EXPORT_BILL = [
    {
        label: defineTextStatusOrder.not_exported_bill,
        status: 1,
        color: '#0057FF'
    },
    {
        label: defineTextStatusOrder.exported_bills,
        status: 2,
        color: '#8e8b94'
    },
    {
        label: defineTextStatusOrder.has_code_cqt,
        status: 3,
        color: '#FF5629'
    },
    {
        label: defineTextStatusOrder.has_invoice_canceled,
        status: 4,
        color: '#FF0000'
    }
]

const ALL = 'all'
const EXPORTED_BILL = 1
const NOT_EXPORT_BILL = 0
const HAS_CODE_CQT = 1
const HAS_INVOICE_CANCELED = 1
const PROCESSED_BILL = 1
const NOT_PROCESSED_BILL = 0
const SELL_LOWER_COST_PRICE = 'is_lower_cost_price'

const CHILD_TAB_WITH_BKAV = [
    {
        title: defineTextTabSeller.need_export,
        status: '6',
        children: [
            {
                title: 'Đã đủ VAT',
                status: 'has_vat'
            },
            {
                title: 'Chưa có VAT',
                status: 'not_has_vat'
            },
            {
                title: 'Cần cập nhật thông tin',
                status: 'need_update_info',
                default: true,
            }
        ]
    },

    {
        title: defineTextTabSeller.need_adjust,
        status: '9',
    },
    {
        title: defineTextTabSeller.need_replace,
        status: '10',
    },
    {
        title: defineTextTabSeller.exported_bills,
        status: '2',
        children: []
    },
    {
        title: defineTextTabSeller.has_code_cqt,
        status: '3',
        children: [
            {
                title: 'Đơn thường',
                status: 'normal',
                default: true,
            },
            {
                title: 'Bị phát sinh hoàn trả',
                status: 'returned'
            }
        ]
    },
    {
        title: defineTextTabSeller.adjust_invoice,
        status: '5',
        children: [
            {
                title: 'Hóa đơn chờ duyệt',
                status: 'pending',
                default: true
            },
            {
                title: 'Hóa đơn đã duyệt',
                status: 'approved'
            },
            {
                title: 'Gửi lỗi',
                status: 'error',
            }
        ]
    },
    {
        title: defineTextTabSeller.replacement_invoice,
        status: '7',
        children: [
            {
                title: 'Hóa đơn chờ duyệt',
                status: 'pending',
                default: true
            },
            {
                title: 'Hóa đơn đã duyệt',
                status: 'approved'
            },
            {
                title: 'Gửi lỗi',
                status: 'error',
            }
        ]
    },
    {
        title: defineTextTabSeller.rejected_invoice,
        status: '8',
        children: [
            {
                title: 'Hóa đơn xuất mới',
                status: 'new',
                default: true
            },
            {
                title: 'Hóa đơn điều chỉnh',
                status: 'adjust'
            },
            {
                title: 'Hóa đơn thay thế',
                status: 'replacement'
            }
        ]
    },
    {
        title: defineTextTabSeller.has_invoice_canceled,
        status: '4',
        children: [
            {
                title: 'Đã huỷ',
                status: 'cancelled',
                default: true,
            },
            {
                title: 'Bị xoá',
                status: 'removed'
            }
        ]
    },
    
];

const CHILD_TAB = [
    {
        title: defineTextTabSeller.all,
        status: "",
        children: []
    },
    {
        title: defineTextTabSeller.not_exported_bill,
        status: '1',
        children: [
            {
                title: 'Đã đủ VAT',
                status: 'has_vat'
            },
            {
                title: 'Chưa có VAT',
                status: 'not_has_vat'
            },
            {
                title: 'Cần cập nhật thông tin',
                status: 'need_update_info',
                default: true,
            }
        ]
    },
    {
        title: defineTextTabSeller.exported_bills,
        status: '2',
        children: []
    },
    {
        title: defineTextTabSeller.has_code_cqt,
        status: '3',
        children: [
            {
                title: 'Đơn thường',
                status: 'normal',
                default: true,
            },
            {
                title: 'Bị phát sinh hoàn trả',
                status: 'returned'
            },
            {
                title: 'Xuất thủ công',
                status: 'manual'
            }
        ]
    },
    {
        title: defineTextTabSeller.adjust_invoice,
        status: '5',
        children: [
            {
                title: 'Hóa đơn chờ duyệt',
                status: 'pending',
                default: true
            },
            {
                title: 'Hóa đơn đã duyệt',
                status: 'approved'
            },
            {
                title: 'Gửi lỗi',
                status: 'error',
            }
        ]
    },
    {
        title: defineTextTabSeller.replacement_invoice,
        status: '7',
        children: [
            {
                title: 'Hóa đơn chờ duyệt',
                status: 'pending',
                default: true
            },
            {
                title: 'Hóa đơn đã duyệt',
                status: 'approved'
            },
            {
                title: 'Gửi lỗi',
                status: 'error',
            }
        ]
    },
    {
        title: defineTextTabSeller.rejected_invoice,
        status: '8',
        children: [
            {
                title: 'Hóa đơn xuất mới',
                status: 'new',
                default: true
            },
            {
                title: 'Hóa đơn điều chỉnh',
                status: 'adjust'
            },
            {
                title: 'Hóa đơn thay thế',
                status: 'replacement'
            }
        ]
    },
    {
        title: defineTextTabSeller.has_invoice_canceled,
        status: '4',
        children: [
            {
                title: 'Đã huỷ',
                status: 'cancelled',
                default: true,
            },
            {
                title: 'Bị xoá',
                status: 'removed'
            }
        ]
    },
];

const CHILD_TAB_RETURN_ORDER = [
    {
        title: defineTextTabReturn.all,
        status: "",
        children: []
    }
];

const RETURN_ORDER_STATUS = 4
const MISA_TEMPLATE_STATUS = 5
const ORDER_STATUS = 3

const TAB_SELL_PRODUCT = 1
const TAB_RETURN_SELL_PRODUCT = 2

const messagesHelperOrder = defineMessages({
    order_shipped: {
        defaultMessage: 'Đã giao cho ĐVVC'
    },
    order_completed: {
        defaultMessage: 'Hoàn thành'
    },
    order_confirm_receive: {
        defaultMessage: 'Đã giao cho người mua'
    },
    order_cancelled: {
        defaultMessage: 'Hủy'
    },
    order_prosessed: {
        defaultMessage: 'Chờ lấy hàng'
    },
})

const STATUS_ORDER_DETAIL = {
    "SHIPPED": messagesHelperOrder.order_shipped,
    "COMPLETED": messagesHelperOrder.order_completed,
    "TO_CONFIRM_RECEIVE": messagesHelperOrder.order_confirm_receive,
    "CANCELLED": messagesHelperOrder.order_cancelled,
    "PROCESSED": messagesHelperOrder.order_prosessed,
};

const MAX_NUM = 1000

const RETURN_INVOICE_TYPE = [
    {
        value: 'NOT_EXPORT',
        label: "Chưa xuất hoá đơn điều chỉnh thay thế",
    },
    {
        value: 'PENDING',
        label: "Chờ duyệt",
    },
    {
        value: 'ADJUSTED',
        label: "Đã điều chỉnh",
    },
    {
        value: 'REPLACED',
        label: "Đã thay thế",
    }
];

const SALE_DOCUMENT_STATUS = [
    {
        value: 'EXPORTED',
        label: "Đẩy chứng từ gốc thành công",
    },
    {
        value: 'NOT_EXPORT',
        label: "Chưa đẩy chứng từ gốc",
    },
];

const ORDER_KOL_TYPE = [
    { label: 'Đơn thường', value: 0 },
    { label: 'Đơn gửi KOC/KOL', value: 1 },
];

const INVOICE_ERROR_OPTIONS = [
    {
        label: "Đẩy hoá đơn thất bại",
        value: 1,
    },
    {
        label: "Đẩy hoá đơn thành công",
        value: 0,
    },
]

export {
    OPTIONS_SOURCE_ORDER,
    MISA_TEMPLATE_STATUS,
    PROCESSED_BILL,
    NOT_PROCESSED_BILL,
    HAS_CODE_CQT,
    HAS_INVOICE_CANCELED,
    CHILD_TAB_RETURN_ORDER,
    STATUS_EXPORT_BILL,
    STATUS_ORDER_DETAIL,
    ALL,
    NOT_EXPORT_BILL,
    EXPORTED_BILL,
    CHILD_TAB_WITH_BKAV,
    CHILD_TAB,
    RETURN_ORDER_STATUS,
    ORDER_STATUS, TAB_SELL_PRODUCT,
    TAB_RETURN_SELL_PRODUCT,
    SELL_LOWER_COST_PRICE,
    MAX_NUM,
    RETURN_INVOICE_TYPE,
    SALE_DOCUMENT_STATUS,
    ORDER_KOL_TYPE,
    INVOICE_ERROR_OPTIONS,
}