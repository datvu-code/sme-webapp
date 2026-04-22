
import { FormattedMessage, defineMessages } from 'react-intl'
import React from 'react'
const defineTextTab = defineMessages({
    setingfinance: {
        defaultMessage: 'Cài đặt tạo đơn bán hàng/trả hàng'
    },
    settingbkav: {
        defaultMessage: 'Cài đặt hóa đơn đối tác'
    },
    settingFinanceOther: {
        defaultMessage: "Cài đặt tài chính khác"
    },
    settingexportbill: {
        defaultMessage: "Cài đặt xuất hóa đơn"
    },
    // settingTradingReport: {
    //     defaultMessage: "Cài đặt báo cáo kinh doanh"
    // },
    // settingVAT: {
    //     defaultMessage: "Cài đặt VAT"
    // },
    settingTemplate: {
        defaultMessage: "Cấu hình xuất file mẫu"
    },
    settingExportPMKT: {
        defaultMessage: "Cài đặt xuất dữ liệu lên Hệ thống quản lý"
    }
})

const defineTextSubTab = defineMessages({
    finance_order: {
        defaultMessage: 'Bán hàng'
    },
    return_order: {
        defaultMessage: "Trả lại hàng bán"
    },
    money_wallet: {
        defaultMessage: "Thu tiền gửi"
    },
    expense_wallet: {
        defaultMessage: "Chi tiền gửi",
    },
})

const sub_tabs = [
    {
        title: defineTextSubTab.finance_order,
        key: 1,
    },
    {
        title: defineTextSubTab.return_order,
        key: 3,
    },
    {
        title: defineTextSubTab.money_wallet,
        key: 5,
    },
    {
        title: defineTextSubTab.expense_wallet,
        key: 6,
    },
];

const tabs_by_sme = [
    {
        title: defineTextTab.setingfinance,
        key: "setingfinance",
    },
    {
        title: defineTextTab.settingbkav,
        key: "settingbkav",
    },
    {
        title: defineTextTab.settingFinanceOther,
        key: "setingfinanceother",
    },
    {
        title: defineTextTab.settingexportbill,
        key: "settingexportbill",
    },
    // {
    //     title: defineTextTab.settingTradingReport,
    //     key: "settingTradingReport",
    // },
    // {
    //     title: defineTextTab.settingVAT,
    //     key: "settingVAT",
    // },
    {
        title: defineTextTab.settingTemplate,
        key: "settingTemplate",
    },
    {
        title: defineTextTab.settingExportPMKT,
        key: "settingExportPMKT",
    },
];

const tabs = [
    {
        title: defineTextTab.setingfinance,
        key: "setingfinance",
    },
    {
        title: defineTextTab.settingFinanceOther,
        key: "setingfinanceother",
    },
    {
        title: defineTextTab.settingexportbill,
        key: "settingexportbill",
    },
    // {
    //     title: defineTextTab.settingTradingReport,
    //     key: "settingTradingReport",
    // },
    // {
    //     title: defineTextTab.settingVAT,
    //     key: "settingVAT",
    // },
    {
        title: defineTextTab.settingTemplate,
        key: "settingTemplate",
    },
    {
        title: defineTextTab.settingExportPMKT,
        key: "settingExportPMKT",
    },
];

const defineTextStatus = defineMessages({
    shipped: {
        defaultMessage: 'Giao cho đơn vị vận chuyển'
    },
    toconfirmreceive: {
        defaultMessage: 'Giao cho người mua'
    },
    completed: {
        defaultMessage: 'Hoàn thành'
    },
    cancel: {
        defaultMessage: 'Phát sinh đơn bất thường'
    },
    return: {
        defaultMessage: 'Xử lý nhập kho'
    },
    packed: {
        defaultMessage: 'Chờ lấy hàng'
    },
    all: {
        defaultMessage: 'Tất cả'
    },
})

const STATUS_CREATE_FINANCE = [
    {
        value: 'SHIPPED',
        label: defineTextStatus.shipped,
    },
    {
        value: 'TO_CONFIRM_RECEIVE',
        label: defineTextStatus.toconfirmreceive,
    },
    {
        value: 'COMPLETED',
        label: defineTextStatus.completed,
    },
    {
        value: 'PROCESSED',
        label: defineTextStatus.packed,
    },
];

const WHEN_CREATE_FINANCE = [
    {
        value: 'cancel',
        label: defineTextStatus.cancel,
    }
];

const INVOICE_STATUS = [
    {
        value: 'auto',
        label: <FormattedMessage defaultMessage='Tự tạo' />,
    },
    {
        value: 'export_code',
        label: <FormattedMessage defaultMessage='Theo phiếu xuất kho' />,
    },
];

const OPTION_FROM_LARK = [
    {
        value: 'is_load_cost_from_lark',
        label: <FormattedMessage defaultMessage='Có' />,
    },
    {
        value: 'is_not_load_cost_from_lark',
        label: <FormattedMessage defaultMessage='Không' />,
    },
];

const INVOICE_STATUS_RETURN = [
    {
        value: 'auto',
        label: <FormattedMessage defaultMessage='Tự tạo' />,
    },
    {
        value: 'import_code',
        label: <FormattedMessage defaultMessage='Theo phiếu nhập kho' />,
    },
];

export const DOCUMENT_TYPES = [
    { value: 1, label: 'Bán hàng' },
    { value: 3, label: 'Trả lại hàng bán' },
    { value: 5, label: 'Thu tiền gửi' }
];

export const TIME_PIVOT_OPTIONS = [
    {
        value: 'custom',
        label: <FormattedMessage defaultMessage='Xuất theo khung giờ ' />,
    },
    {
        value: 'default',
        label: <FormattedMessage defaultMessage='Xuất ngay sau khi đủ điều kiện' />,
    },
]

export const TIME_OPTIONS = [
    {
        value: "03:00:00",
        label: <FormattedMessage defaultMessage="03:00" />,
    },
    {
        value: "06:00:00",
        label: <FormattedMessage defaultMessage="06:00" />,
    },
    {
        value: "12:00:00",
        label: <FormattedMessage defaultMessage="12:00" />,
    },
    {
        value: "18:00:00",
        label: <FormattedMessage defaultMessage="18:00" />,
    },
    {
        value: "23:00:00",
        label: <FormattedMessage defaultMessage="23:00" />,
    },
];

export const ACCOUNTING_OPTIONS = [
    { 
        value: 'amis',
        label: 'Amis',
    },
    {
        value: 'cegid', 
        label: 'Cegid',
    }
];

export const INVOICE_EXPORT_STATUS_OPTIONS = [
    {
        value: null,
        label: defineTextStatus.all
    },
    {
        value: 'TO_CONFIRM_RECEIVE',
        label: defineTextStatus.toconfirmreceive
    },
    {
        value: 'PROCESSED',
        label: defineTextStatus.packed
    },
    {
        value: 'SHIPPED',
        label: defineTextStatus.shipped
    },
    {
        value: 'COMPLETED',
        label: defineTextStatus.completed
    },
];

export { INVOICE_STATUS_RETURN, WHEN_CREATE_FINANCE, tabs, sub_tabs, tabs_by_sme, STATUS_CREATE_FINANCE, INVOICE_STATUS, OPTION_FROM_LARK }