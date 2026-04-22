import { FormattedMessage, defineMessages } from "react-intl";
import React from "react";

const messagesSourceOrder = defineMessages({
	manual: {
		defaultMessage: "Đơn thủ công",
	},
	platform: {
		defaultMessage: "Đơn từ sàn",
	},
});

const OPTIONS_SOURCE_ORDER = [
	{ value: "manual", label: messagesSourceOrder.manual },
	{ value: "platform", label: messagesSourceOrder.platform },
];

const defineTextTabSeller = defineMessages({
	all: {
		defaultMessage: "Tất cả",
	},
	not_exported_bill: {
		defaultMessage: "Chưa xuất hóa đơn",
	},
	exported_bills: {
		defaultMessage: "Chờ cấp mã",
	},
	has_code_cqt: {
		defaultMessage: "Đã cấp mã",
	},
	has_invoice_canceled: {
		defaultMessage: "Đã hủy",
	},
	not_has_vat: {
		defaultMessage: "Chưa có VAT",
	},
	adjust_invoice: {
		defaultMessage: "Hoá đơn điều chỉnh",
	},
	replacement_invoice: {
		defaultMessage: "Hoá đơn thay thế",
	},
	rejected_invoice: {
		defaultMessage: "Hoá đơn bị từ chối",
	},
});

const defineTextTabReturn = defineMessages({
	all: {
		defaultMessage: "Tất cả",
	},
});

const defineTextStatusOrder = defineMessages({
	not_exported_bill: {
		defaultMessage: "Chưa xuất hóa đơn",
	},
	exported_bills: {
		defaultMessage: "Chờ cấp mã",
	},
	has_code_cqt: {
		defaultMessage: "Đã cấp mã",
	},
	has_invoice_canceled: {
		defaultMessage: "Đã hủy",
	},
});

const STATUS_EXPORT_BILL = [
	{
		label: defineTextStatusOrder.not_exported_bill,
		status: 1,
		color: "#0057FF",
	},
	{
		label: defineTextStatusOrder.exported_bills,
		status: 2,
		color: "#8e8b94",
	},
	{
		label: defineTextStatusOrder.has_code_cqt,
		status: 3,
		color: "#FF5629",
	},
	{
		label: defineTextStatusOrder.has_invoice_canceled,
		status: 4,
		color: "#FF0000",
	},
];

const ALL = "all";
const EXPORTED_BILL = 1;
const NOT_EXPORT_BILL = 0;
const HAS_CODE_CQT = 1;
const HAS_INVOICE_CANCELED = 1;
const PROCESSED_BILL = 1;
const NOT_PROCESSED_BILL = 0;
const SELL_LOWER_COST_PRICE = "is_lower_cost_price";

const CHILD_TAB_WITH_BKAV = [
	{
		title: defineTextTabSeller.all,
		status: "",
		children: [],
	},
	{
		title: defineTextTabSeller.not_exported_bill,
		status: "1",
		children: [
			{
				title: "Đã đủ VAT",
				status: "has_vat",
			},
			{
				title: "Chưa có VAT",
				status: "not_has_vat",
			},
			{
				title: "Cần cập nhật thông tin",
				status: "need_update_info",
				default: true,
			},
		],
	},
	{
		title: defineTextTabSeller.exported_bills,
		status: "2",
		children: [
			{
				title: "Chờ xử lý",
				status: "waiting",
				default: true,
			},
			{
				title: "Gửi lỗi",
				status: "error",
			},
		],
	},
	{
		title: defineTextTabSeller.has_code_cqt,
		status: "3",
		children: [
			{
				title: "Đơn thường",
				status: "normal",
				default: true,
			},
			{
				title: "Hóa đơn cần điều chỉnh/Thay thế",
				status: "returned",
			},
			{
				title: "Hóa đơn hoàn hủy chưa cấp mã đầu ra",
				status: "returned-input",
			},
		],
	},
	{
		title: defineTextTabSeller.adjust_invoice,
		status: "5",
		children: [
			{
				title: "Hóa đơn chờ duyệt",
				status: "pending",
				default: true,
			},
			{
				title: "Hóa đơn đã duyệt",
				status: "approved",
			},
			{
				title: "Gửi lỗi",
				status: "error",
			},
		],
	},
	{
		title: defineTextTabSeller.replacement_invoice,
		status: "7",
		children: [
			{
				title: "Hóa đơn chờ duyệt",
				status: "pending",
				default: true,
			},
			{
				title: "Hóa đơn đã duyệt",
				status: "approved",
			},
			{
				title: "Gửi lỗi",
				status: "error",
			},
		],
	},
	{
		title: defineTextTabSeller.rejected_invoice,
		status: "8",
		children: [
			{
				title: "Hóa đơn xuất mới",
				status: "new",
				default: true,
			},
			{
				title: "Hóa đơn điều chỉnh",
				status: "adjust",
			},
			{
				title: "Hóa đơn thay thế",
				status: "replacement",
			},
		],
	},
	{
		title: defineTextTabSeller.has_invoice_canceled,
		status: "4",
		children: [
			{
				title: "Đã huỷ",
				status: "cancelled",
				default: true,
			},
		],
	},
];

const CHILD_TAB_RETURN_ORDER = [
	{
		title: defineTextTabReturn.all,
		status: "",
	},
];

const RETURN_ORDER_STATUS = 4;
const MISA_TEMPLATE_STATUS = 5;
const ORDER_STATUS = 3;

const TAB_SELL_PRODUCT = 1;
const TAB_RETURN_SELL_PRODUCT = 2;

const messagesHelperOrder = defineMessages({
	order_shipped: {
		defaultMessage: "Đã giao cho ĐVVC",
	},
	order_completed: {
		defaultMessage: "Hoàn thành",
	},
	order_confirm_receive: {
		defaultMessage: "Đã giao cho người mua",
	},
	order_cancelled: {
		defaultMessage: "Hủy",
	},
	order_prosessed: {
		defaultMessage: "Chờ lấy hàng",
	},
});

const STATUS_ORDER_DETAIL = {
	SHIPPED: messagesHelperOrder.order_shipped,
	COMPLETED: messagesHelperOrder.order_completed,
	TO_CONFIRM_RECEIVE: messagesHelperOrder.order_confirm_receive,
	CANCELLED: messagesHelperOrder.order_cancelled,
	PROCESSED: messagesHelperOrder.order_prosessed,
};

const MAX_NUM = 1000;

const optionsSearchByTimes = [
	{
		value: "order_at",
		label: <FormattedMessage defaultMessage="Thời gian đặt hàng" />,
	},
	{
		value: "completed_at",
		label: <FormattedMessage defaultMessage="Ngày hoàn thành" />,
	},
	{
		value: "received_at",
		label: <FormattedMessage defaultMessage="Thời gian giao cho người mua" />,
	},
	{
		value: "wh_exported_at",
		label: <FormattedMessage defaultMessage="Thời gian xuất kho" />,
	},
	{
		value: "payout_time",
		label: <FormattedMessage defaultMessage="Thời gian quyết toán" />,
	},
	{
		value: "shipped_at",
		label: <FormattedMessage defaultMessage="Thời gian giao hàng cho ĐVVC" />,
	},
];

const OPTION_SOURCE = [
	{
		value: "platform",
		label: <FormattedMessage defaultMessage="Đơn từ sàn" />,
	},
	{
		value: "manual",
		label: <FormattedMessage defaultMessage="Đơn thủ công" />,
	},
	{
		value: "pos",
		label: <FormattedMessage defaultMessage="Đơn hàng POS" />,
	},
];

const optionsTemplate = [
	{
		value: null,
		label: <FormattedMessage defaultMessage="Mẫu thông tin cơ bản" />,
	},
];

const optionsTypeExport = [
    {
        value: 1,
        label: "Chưa xuất hóa đơn",
    },
    {
        value: 2,
        label: "Chờ cấp mã",
    },
    {
        value: 3,
        label: "Đã cấp mã",
    },
    {
        value: 5,
        label: "Hoá đơn điều chỉnh",
    },
    {
        value: 7,
        label: "Hoá đơn thay thế",
    },
    {
        value: 8,
        label: "Hoá đơn bị từ chối",
    },
    {
        value: 4,
        label: "Đã hủy",
    },
];

const OPTIONS_ORDERS_STATUS = [
	{
		value: 1,
		label: "Đơn hàng thường",
	},
	{
		value: 2,
		label: "Đơn hàng phát sinh hoàn trả",
	}
];
const optionsTypeOrder = [
	{
		value: 0,
		label: <FormattedMessage defaultMessage="Đơn không có thay đổi" />,
	},
	{
		value: 1,
		label: <FormattedMessage defaultMessage="Đơn có thay đổi" />,
	},
];

const optionsVerifyStatus = [
	{
		value: 1,
		label: <FormattedMessage defaultMessage="Đơn chưa đối soát" />,
	},
	{
		value: 2,
		label: <FormattedMessage defaultMessage="Đơn thành công sau đối soát" />,
	},
	{
		value: 3,
		label: <FormattedMessage defaultMessage="Đơn lỗi sau đối soát" />,
	},
];

const optionsStatusTypeOrder = [
	{
		value: 0,
		label: <FormattedMessage defaultMessage="Đơn hàng thường" />,
	},
	{
		value: 1,
		label: <FormattedMessage defaultMessage="Đơn phát sinh hoàn trả" />,
	},
];

export {
	OPTIONS_SOURCE_ORDER,
	MISA_TEMPLATE_STATUS,
	PROCESSED_BILL,
	OPTIONS_ORDERS_STATUS,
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
	RETURN_ORDER_STATUS,
	ORDER_STATUS,
	TAB_SELL_PRODUCT,
	TAB_RETURN_SELL_PRODUCT,
	SELL_LOWER_COST_PRICE,
	MAX_NUM,
	optionsSearchByTimes,
	OPTION_SOURCE,
	optionsTemplate,
	optionsTypeExport,
	optionsTypeOrder,
	optionsVerifyStatus,
	optionsStatusTypeOrder,
};
