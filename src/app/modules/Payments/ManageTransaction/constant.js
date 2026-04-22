import React from 'react';
import { FormattedMessage, defineMessages } from 'react-intl';

const messagesSearch = defineMessages({
    order_ref_id: {
        defaultMessage: 'Mã đơn hàng'
    },
    service_ref_id: {
        defaultMessage: 'Mã giao dịch tham chiếu'
    },
    transaction_ref_id: {
        defaultMessage: 'Mã giao dịch'
    },
    phOrderRefId: {
        defaultMessage: 'Tìm theo mã đơn hàng'
    },
    phTransactionRefId: {
        defaultMessage: 'Tìm theo mã giao dịch'
    },
    phServiceRefId: {
        defaultMessage: 'Tìm theo mã giao dịch tham chiếu'
    },
    pending: {
        defaultMessage: 'Chờ thanh toán'
    },
    success: {
        defaultMessage: 'Thanh toán thành công'
    },
    failed: {
        defaultMessage: 'Thanh toán lỗi'
    },
    balanced: {
        defaultMessage: 'Cân bằng'
    },
    mismatched: {
        defaultMessage: 'Lệch tiền'
    },
});

export const SEARCH_OPTIONS = [
    { 
        value: 'transaction_ref_id', 
        label: <FormattedMessage {...messagesSearch.transaction_ref_id} />, 
        placeholder: messagesSearch.transaction_ref_id 
    },
    { 
        value: 'order_ref_id', 
        label: <FormattedMessage {...messagesSearch.order_ref_id} />, 
        placeholder: messagesSearch.order_ref_id 
    },
    { 
        value: 'service_ref_id', 
        label: <FormattedMessage {...messagesSearch.service_ref_id} />, 
        placeholder: messagesSearch.service_ref_id 
    },
];

export const SEARCH_OPTIONS_PLACEHOLDER = [
    { 
        value: 'order_ref_id', 
        label: <FormattedMessage {...messagesSearch.phOrderRefId} />, 
        placeholder: messagesSearch.phOrderRefId 
    },
    { 
        value: 'transaction_ref_id', 
        label: <FormattedMessage {...messagesSearch.phTransactionRefId} />, 
        placeholder: messagesSearch.phTransactionRefId 
    },
    { 
        value: 'service_ref_id', 
        label: <FormattedMessage {...messagesSearch.phServiceRefId} />, 
        placeholder: messagesSearch.phServiceRefId 
    },
];

export const MANAGE_TRANSACTION_TABS = [
    {
        value: 'napas_gateway',
        label: <FormattedMessage defaultMessage="Cổng Napas" />
    },
    {
        value: 'sepay_gateway',
        label: <FormattedMessage defaultMessage="Cổng Sepay" />
    },
];

export const SEARCH_OPTIONS_TIME_TYPE = [
    { value: 'created_at', label: <FormattedMessage defaultMessage='Ngày phát sinh giao dịch' />, placeholder: { defaultMessage: "Ngày phát sinh giao dịch" }},
    { value: 'trans_date_time', label: <FormattedMessage defaultMessage='Ngày phát sinh giao dịch chuyển tiền' />, placeholder: { defaultMessage: "Ngày phát sinh giao dịch chuyển tiền" }},
];

// Trạng thái giao dịch
export const TRANSACTION_STATUS_OPTIONS = [
    { value: 0, label: <FormattedMessage {...messagesSearch.pending} /> },  // Chờ thanh toán
    { value: 2, label: <FormattedMessage {...messagesSearch.success} /> },  // Thanh toán thành công
    { value: 3, label: <FormattedMessage {...messagesSearch.failed} /> },   // Thanh toán lỗi
];

export const TRANSACTION_STATUS_MAP = {
    0: {
        text: "Chờ thanh toán",
        color: "#3B82F6",
        message: <FormattedMessage defaultMessage="Chờ thanh toán" />,
    },
    1: {
        text: "Đã thanh toán",
        color: "#28a745",
        message: <FormattedMessage defaultMessage="Đã thanh toán" />,
    }
};

export const TRANSACTION_DIFF_MONEY_OPTIONS = [
    { value: 0, label: <FormattedMessage {...messagesSearch.balanced} /> },  // Cân bằng
    { value: 1, label: <FormattedMessage {...messagesSearch.mismatched} /> } // Lệch tiền
];
