import { FormattedMessage, defineMessages } from "react-intl";
import React from "react";

const defineTextTime = defineMessages({
    transaction_time: {
        defaultMessage: "Ngày phát sinh giao dịch",
    },
    order_at: {
        defaultMessage: "Ngày phát sinh đơn hàng",
    },
});
const optionsSearchByTimes = [
    {
        value: "transaction_time",
        label: defineTextTime.transaction_time,
    },
    {
        value: "order_at",
        label: defineTextTime.order_at,
    },
];

const defineTextSearch = defineMessages({
    finance_code: {
        defaultMessage: "Số chứng từ",
    },
    order_ref_id: {
        defaultMessage: "Mã đơn hàng",
    },
});
const optionsSearch = [
    {
        value: "finance_code",
        label: defineTextSearch.finance_code,
    },
    {
        value: "order_ref_id",
        label: defineTextSearch.order_ref_id,
    },
];

const defineTextTransactionType = defineMessages({
    ORDER: {
        defaultMessage: "Doanh thu đơn hàng",
    },
    ADJUSTMENT: {
        defaultMessage: "Điều chỉnh",
    },
    WITHDRAW: {
        defaultMessage: "Rút tiền",
    },
});
const optionsSubTransactionType = [
    {
        value: "ORDER",
        label: defineTextTransactionType.ORDER,
    },
    {
        value: "ADJUSTMENT",
        label: defineTextTransactionType.ADJUSTMENT,
    },
    {
        value: "WITHDRAW",
        label: defineTextTransactionType.WITHDRAW,
    },
];

const SALE_DOCUMENT_STATUS = [
    {
        value: "EXPORTED",
        label: "Đẩy chứng từ gốc thành công",
    },
    {
        value: "NOT_EXPORT",
        label: "Chưa đẩy chứng từ gốc",
    },
];

const optionsTransactionOrderType = [
    {
        value: 0,
        label: "Giao dịch không có đơn hàng",
    },
    {
        value: 1,
        label: "Giao dịch có mã đơn hàng",
    },
];

const defineTab = defineMessages({
    all: {
        defaultMessage: "Tất cả",
    },
    in: {
        defaultMessage: "Tiền vào",
    },
    out: {
        defaultMessage: "Tiền ra",
    },
    other: {
        defaultMessage: "Giao dịch khác",
    },
});
const TABS = [
    {
        value: "",
        label: defineTab.all,
        tooltip: "",
    },
    {
        value: "in",
        label: defineTab.in,
        tooltip: "Các giao dịch tiền vào của đơn hàng",
    },
    {
        value: "out",
        label: defineTab.out,
        tooltip: "Các giao dịch tiền ra của đơn hàng",
    },
    {
        value: "other",
        label: defineTab.other,
        tooltip: "Các giao dịch phát sinh khác không liên quan đến đơn hàng",
    },
];

const optionsErpStatus = [
    { label: { defaultMessage: "Chưa đẩy" }, value: 0 },
    { label: { defaultMessage: "UPS đang xử lý" }, value: 1 },
    { label: { defaultMessage: "ERP đang xử lý" }, value: 4 },
    { label: { defaultMessage: "Đẩy sang thành công" }, value: 2 },
    { label: { defaultMessage: "Đẩy sang thất bại" }, value: 3 },
];

const optionsErpTypes = [
    {
        label: { defaultMessage: "Đẩy theo chi tiết giao dịch - Đẩy thu" },
        value: 1,
    },
    {
        label: { defaultMessage: "Đẩy theo chi tiết giao dịch - Đẩy chi" },
        value: 2,
    },
    { label: { defaultMessage: "Đẩy theo tổng" }, value: 0 },
];

const exportMessages = defineMessages({
    export_income: {
        defaultMessage: "Xuất thu trong giao dịch",
    },
    export_expense: {
        defaultMessage: "Xuất chi trong giao dịch",
    },
    export_total: {
        defaultMessage: "Xuất tổng tiền phát sinh",
    },
});

const exportFileOptions = [
    { message: exportMessages.export_income, value: 5 },
    { message: exportMessages.export_expense, value: 6 },
    { message: exportMessages.export_total, value: 0 },
];

const FILE_IMPORT_STAG =
    "https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/File_mau_doi_soat.xlsx";
const FILE_IMPORT_PROD =
    "https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/File_mau_doi_soat.xlsx";

const ExportLeftIcon = ({ size = 16, color = "#000", ...props }) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <polyline
                points="3 7 3 3 7 3"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
            />
            <path
                d="M13.89 5H20a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V13.89"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
            />
            <line
                x1="3"
                y1="3"
                x2="13"
                y2="13"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
            />
        </svg>
    );
};

const ExportIcon = ({ size = 16, color = "#000", ...props }) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <polyline
                points="17 3 21 3 21 7"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
            />
            <path
                d="M19 13.89V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6A1 1 0 0 1 4 5h6.11"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
            />
            <line
                x1="11"
                y1="13"
                x2="21"
                y2="3"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
            />
        </svg>
    );
};

const PlaneIcon = ({ size = 16, color = "#000", ...props }) => {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill="currentColor"
            viewBox="0 0 16 16"
            {...props}
        >
            <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
        </svg>
    );
};

export {
    exportFileOptions,
    optionsErpStatus,
    optionsErpTypes,
    optionsSearchByTimes,
    optionsSearch,
    optionsSubTransactionType,
    TABS,
    optionsTransactionOrderType,
    SALE_DOCUMENT_STATUS,
    ExportIcon,
    ExportLeftIcon,
    PlaneIcon
};
