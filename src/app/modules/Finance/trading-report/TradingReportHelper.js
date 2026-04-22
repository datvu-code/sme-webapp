import React from 'react';
import { FormattedMessage, defineMessages } from 'react-intl';

const TABS_TRADING_REPORT = [
    { value: 'overview', label: <FormattedMessage defaultMessage='Tổng quan' /> },
    { value: 'channel', label: <FormattedMessage defaultMessage='Theo sàn' /> },
];

const STATUS_ORDER = [
    { value: 'completed', label: <FormattedMessage defaultMessage='Hoàn thành' /> },
    { value: 'payout', label: <FormattedMessage defaultMessage='Đã quyết toán' /> },
    { value: 'shipped', label: <FormattedMessage defaultMessage='Đã giao cho ĐVVC' /> },
];

const ORDER_TYPE_OPTIONS = [
    { value: 'order_at', label: <FormattedMessage defaultMessage="Thời gian đặt hàng" /> },
    { value: 'completed_at', label: <FormattedMessage defaultMessage="Thời gian hoàn thành" /> },
    { value: 'payout_time', label: <FormattedMessage defaultMessage="Thời gian đơn được quyết toán" /> },
];

const DATE_TYPE_OPTIONS = [
    { value: 1, label: <FormattedMessage defaultMessage='Năm' /> },
    { value: 2, label: <FormattedMessage defaultMessage='Quý' /> },
    { value: 3, label: <FormattedMessage defaultMessage='Tháng' /> },
    { value: 4, label: <FormattedMessage defaultMessage='Tuần' /> },
    { value: 5, label: <FormattedMessage defaultMessage='Ngày' /> },
];

const COMPARE_TYPE_OPTIONS = [
    { value: 1, label: <FormattedMessage defaultMessage='Kỳ trước' /> },
    { value: 2, label: <FormattedMessage defaultMessage='Cùng kỳ năm trước' /> },
];

const financeDashboardDefineMss = defineMessages({
    net_profit: {
        defaultMessage: 'Lợi nhuận thuần'
    },
    revenue_sell_before_vat: {
        defaultMessage: 'Doanh thu bán hàng'
    },
    revenue_return_before_vat: {
        defaultMessage: 'Doanh thu hàng bán trả lại'
    },
    net_revenue: {
        defaultMessage: 'Doanh thu thuần'
    },
    cost_price_before_vat: {
        defaultMessage: 'Giá vốn hàng bán'
    },
    gross_profit: {
        defaultMessage: 'Lợi nhuận gộp'
    },
    selling_expense: {
        defaultMessage: 'Chi phí Sales & Marketing'
    },
    corporate_management_expense: {
        defaultMessage: 'Chi phí vận hành nội bộ'
    },
    other_profit: {
        defaultMessage: 'Lợi nhuận khác'
    },
    total_accounting_profit_before_tax: {
        defaultMessage: 'Tổng lợi nhuận kế toán trước thuế'
    },
})

const KEY_FINANCE_DASHBOARD_CHART = {
    'net_profit': {
        color: '#00DB6D',
        label: financeDashboardDefineMss.net_profit
    },
    'revenue_sell_before_vat': {
        color: '#2589f5',
        label: financeDashboardDefineMss.revenue_sell_before_vat
    },
    'revenue_return_before_vat': {
        color: '#FCB1A6',
        label: financeDashboardDefineMss.revenue_return_before_vat
    },
    'net_revenue': {
        color: '#FFE602',
        label: financeDashboardDefineMss.net_revenue
    },
    'cost_price_before_vat': {
        color: '#C4C4C4',
        label: financeDashboardDefineMss.cost_price_before_vat
    },
    'gross_profit': {
        color: '#B4D7EE',
        label: financeDashboardDefineMss.gross_profit
    },
    'selling_expense': {
        color: '#a12a2a',
        label: financeDashboardDefineMss.selling_expense
    },
    'corporate_management_expense': {
        color: '#630225',
        label: financeDashboardDefineMss.corporate_management_expense
    },
    'other_profit': {
        color: '#02630f',
        label: financeDashboardDefineMss.other_profit
    },
    'total_accounting_profit_before_tax': {
        color: '#83db00',
        label: financeDashboardDefineMss.total_accounting_profit_before_tax
    }
};
  

export { STATUS_ORDER, TABS_TRADING_REPORT, ORDER_TYPE_OPTIONS, DATE_TYPE_OPTIONS, COMPARE_TYPE_OPTIONS, KEY_FINANCE_DASHBOARD_CHART };