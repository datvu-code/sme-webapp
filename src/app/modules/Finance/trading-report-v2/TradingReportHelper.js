import React from 'react';
import { FormattedMessage, defineMessages } from 'react-intl';

const TABS_TRADING_REPORT = [
    { value: 'overview', label: <FormattedMessage defaultMessage='Tổng quan' /> },
    { value: 'channel', label: <FormattedMessage defaultMessage='Theo sàn' /> },
];

const TIME_PIVOT_OPTION = [
    { value: 1, label: <FormattedMessage defaultMessage='Theo thời gian đặt hàng' /> },
    { value: 2, label: <FormattedMessage defaultMessage='Theo thời gian quyết toán' /> },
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
    internal_operation_expense: {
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
    'internal_operation_expense': {
        color: '#630225',
        label: financeDashboardDefineMss.internal_operation_expense
    },
    'total_accounting_profit_before_tax': {
        color: '#83db00',
        label: financeDashboardDefineMss.total_accounting_profit_before_tax
    }
};

export const TEMPLATE_ID = process.env.REACT_APP_MODE == 'PROD' ? 1 : 9;

export const TITLE_MAP = {
    'revenue_sell_before_vat': 'Doanh thu bán hàng',
    'revenue_return_before_vat': 'Doanh thu hàng bán trả lại',
    'net_revenue': 'Doanh thu thuần',
    'cost_price_before_vat': 'Giá vốn hàng bán',
    'gross_profit': 'Lợi nhuận gộp',
    'net_profit': 'Lợi nhuận thuần',
    'total_accounting_profit_before_tax': 'Tổng lợi nhuận kế toán trước thuế',
    'other_cost': 'Chi phí khác',
    'selling_expense': 'Chi phí Sales và Marketing',
    'marketplace_fee': 'Chi phí sàn',
    'fixed_fee': 'Phí cố định',
    'payment_fee': 'Phí thanh toán',
    'service_fee': 'Phí dịch vụ',
    'infrastructure_fee': 'Phí hạ tầng',
    'other_fee': 'Chi phí nội sàn khác',
    'service_support_shipping_promo_fee': 'Phí dịch vụ hỗ trợ ưu đãi vận chuyển (Shopee)',
    'mega_live_package_fee': 'Phí dịch vụ gói Mega Live (Shopee)',
    'voucher_extra_package_fee': 'Phí dịch vụ gói Voucher extra (Shopee)',
    'content_xtra_package_fee': 'Phí dịch vụ gói Content Xtra (Shopee)',
    'freeship_xtra_plus_fee': 'Phí Freeship Xtra Plus (Shopee)',
    'piship_fee': 'Phí PiShip (Shopee)',
    'voucher_extra_tiktok_fee': 'Phí dịch vụ Voucher extra (Tiktok)',
    'sfp_tiktok_fee': 'Phí dịch vụ SFP (Tiktok)',
    'infrastructure_shopee_fee': 'Phí hạ tầng (Shopee)',
    'order_processing_tiktok_fee': 'Phí xử lý đơn hàng (Tiktok)',
    'shipping_seller_tiktok_fee': 'Phí vận chuyển nhà bán (Tiktok)',
    'flash_sale_tiktok_fee': 'Phí dịch vụ Flash Sale (Tiktok)',
    'vat_deduction_tiktok': 'Khấu trừ thuế VAT (Tiktok)',
    'pit_deduction_tiktok': 'Khấu trừ thuế PIT (Tiktok)',
    'pay_later_tiktok_fee': 'Phí chương trình ví trả sau TikTok (Tiktok)',
    'campaign_resource_tiktok_fee': 'Phí tài nguyên chiến dịch (Tiktok)',
    'shipping_refund_tiktok_fee': 'Phí hoàn phí vận chuyển (Tiktok)',
    'operating_expense': 'Chi phí vận hành',
    'outsourcing_expense': 'Chi phí thuê ngoài',
    'store_operation_fee': 'Phí vận hành gian hàng đối tác',
    'commission_fee': 'Hoa hồng đối tác',
    'warehouse_fee': 'Phí kho bãi đối tác', 
    'warehouse_labor_expense': 'Chi phí nhân công vận hành',
    'management_and_administration_expense': 'Chi phí quản lý và điều hành',
    'warehouse_fee_expense': 'Chi phí kho bãi',
    'damaged_goods_shipping_expense': 'Chi phí hàng hỏng',
    'other_operating_expenses': 'Chi phí vận hành khác',
    'internal_operation_expense': 'Chi phí vận hành nội bộ',
    'warehouse_rental_fee': 'Phí thuê kho bãi',
    'material_fee': 'Phí vật tư',
    'labor_expense': 'Chi phí nhân công kho bãi',
    'other_expense': 'Chi phí kho bãi khác',
    'marketing_fee': 'Chi phí Marketing',
    'booking_koc_kol_expense': 'Chi phí booking KOCs/KOLs',
    'booking_self_channel_expense': 'Chi phí booking Self - channel',
    'livestream_koc_kol_expense': 'Chi phí livestream KOCs/KOLs',
    'livestream_self_channel_expense': 'Chi phí livestream Self - channel',
    'ads_expense': 'Chi phí Ads',
    'coin_expense': 'Chi phí xu',
    'sample_koc_expense': 'Chi phí sample KOC',
    'shipping_expense': 'Chi phí ship hàng',
    'affiliate_marketing_expense': 'Chi phí Tiếp thị liên kết',
    'affiliate_shopee_commission': 'Chi phí hoa hồng tiếp thị liên kết (Shopee)',
    'affiliate_tiktok_commission': 'Chi phí hoa hồng affiliate (TikTok)',
    'affiliate_partner_tiktok_commission': 'Chi phí hoa hồng cho đối tác affiliate (TikTok)',
    'store_ads_commission': 'Chi phí hoa hồng quảng cáo cửa hàng',
    'marketing_solution_expense': 'Chi phí Marketing Solution',
    'ams_shopee_service_fee': 'Phí dịch vụ chương trình AMS (Shopee)',
    'eams_tiktok_service_fee': 'Phí dịch vụ chương trình EAMS (TikTok)',
    'promotion_expense': 'Chi phí khuyến mãi',
    'gift_expense': 'Chi phí quà tặng',
    'sales_discount': 'Giảm giá bán hàng',
};
  

export { STATUS_ORDER, TABS_TRADING_REPORT, ORDER_TYPE_OPTIONS, DATE_TYPE_OPTIONS, COMPARE_TYPE_OPTIONS, KEY_FINANCE_DASHBOARD_CHART, TIME_PIVOT_OPTION };