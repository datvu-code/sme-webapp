import React from "react";
import { FormattedMessage } from "react-intl";

export const CAMPAIGN_LIST_PRODUCT = [
    { value: 'name', label: <FormattedMessage defaultMessage="Tên chiến dịch" /> },
    { value: 'status', label: <FormattedMessage defaultMessage="Bật/Tắt" />, sortable: true },
    { value: 'secondary_status', label: <FormattedMessage defaultMessage="Trạng thái" />, width: 160, sortable: true },
    { value: 'ref_store_id', label: <FormattedMessage defaultMessage="Gian hàng" /> },
    {
        value: 'schedule',
        label: <FormattedMessage defaultMessage="Thời gian theo lịch" />,
        width: 200
    },
    {
        value: 'budget',
        label: <FormattedMessage defaultMessage="Ngân sách hiện tại" />,
        width: 250,
        sortable: true
    },
    { value: 'roas_value', label: <FormattedMessage defaultMessage="ROI mục tiêu" />, sortable: true },
    { value: 't_pd_adjusted_roas_bid', label: <FormattedMessage defaultMessage="ROI mục tiêu ngày khuyến mãi" /> },
    { value: 'cost', label: <FormattedMessage defaultMessage="Chi phí" />, sortable: true },
    { value: 'net_cost', label: <FormattedMessage defaultMessage="Chi phí ròng" /> },
    { value: 'orders', label: <FormattedMessage defaultMessage="Đơn hàng (SKU)" /> },
    { value: 'cost_per_order', label: <FormattedMessage defaultMessage="Chi phí cho mỗi đơn hàng" /> },
    { value: 'gross_revenue', label: <FormattedMessage defaultMessage="Doanh thu gộp" />, sortable: true },
    { value: 'cir', label: <FormattedMessage defaultMessage="CIR" />, sortable: true },
    { value: 'roi', label: <FormattedMessage defaultMessage="ROI" />, sortable: true },
    { value: 'acos', label: <FormattedMessage defaultMessage="ACOS" />, sortable: true },
    { value: 'sync_status', label: <FormattedMessage defaultMessage="Trạng thái đồng bộ" /> },
    { value: 't_auto_budget_enabled', label: <FormattedMessage defaultMessage="Tự động tăng ngân sách" /> },
    { value: 't_promotion_day_on', label: <FormattedMessage defaultMessage="Ngày khuyến mãi" /> },
    { value: 'updated_at', label: <FormattedMessage defaultMessage="Thời gian cập nhật" /> },
    { value: 'ads_advertiser_name', label: <FormattedMessage defaultMessage="Tài khoản TikTok" /> },
]

export const CAMPAIGN_LIST_LIVE = [
    { value: 'name', label: <FormattedMessage defaultMessage="Tên chiến dịch" /> },
    { value: 'status', label: <FormattedMessage defaultMessage="Bật/Tắt" />, sortable: true },
    { value: 'secondary_status', label: <FormattedMessage defaultMessage="Trạng thái" />, width: 160, sortable: true },
    { value: 'ref_store_id', label: <FormattedMessage defaultMessage="Gian hàng" /> },
    {
        value: 'schedule',
        label: <FormattedMessage defaultMessage="Thời gian theo lịch" />,
        width: 200
    },
    { value: 'roas_value', label: <FormattedMessage defaultMessage="ROI mục tiêu" />, sortable: true },
    { value: 't_pd_adjusted_roas_bid', label: <FormattedMessage defaultMessage="ROI mục tiêu ngày khuyến mãi" /> },
    { value: 'cost', label: <FormattedMessage defaultMessage="Chi phí" />, sortable: true },
    { value: 'net_cost', label: <FormattedMessage defaultMessage="Chi phí ròng" />, sortable: true },
    { value: 'orders', label: <FormattedMessage defaultMessage="Đơn hàng (SKU)" />, sortable: true },
    { value: 'cost_per_order', label: <FormattedMessage defaultMessage="Chi phí cho mỗi đơn hàng" /> },
    { value: 'gross_revenue', label: <FormattedMessage defaultMessage="Doanh thu gộp" />, sortable: true },
    { value: 'roi', label: <FormattedMessage defaultMessage="ROI" />, sortable: true },
    { value: 'acos', label: <FormattedMessage defaultMessage="ACOS" />, sortable: true },
    { value: 'cir', label: <FormattedMessage defaultMessage="CIR" />, sortable: true },

    {
        value: 'tt_account_name',
        label: <FormattedMessage defaultMessage="Tài khoản TikTok có sẵn" />,
        width: 280
    },
    { value: 'budget', label: <FormattedMessage defaultMessage="Ngân sách hằng ngày" />, sortable: true, width: 250 },
    { value: 'all_shops_gross_revenue', label: <FormattedMessage defaultMessage="Doanh thu gộp (Cửa hàng hiện tại)" /> },
    { value: 'all_shops_roi', label: <FormattedMessage defaultMessage="ROI (Cửa hàng hiện tại)" /> },
    { value: 'all_shops_orders', label: <FormattedMessage defaultMessage="Đơn hàng (Cửa hàng hiện tại)" /> },
    { value: 'all_shops_cost_per_order', label: <FormattedMessage defaultMessage="Chi phí mỗi đơn hàng (Cửa hàng hiện tại)" /> },
    { value: 'live_views', label: <FormattedMessage defaultMessage="Số lượt xem phiên LIVE" /> },
    { value: 'cost_per_live_view', label: <FormattedMessage defaultMessage="Chi phí cho mỗi lượt xem trên phiên LIVE" /> },
    { value: 'ten_second_live_views', label: <FormattedMessage defaultMessage="Số lượt xem phiên LIVE trong 10 giây" /> },
    { value: 'cost_per_10_second_live_view', label: <FormattedMessage defaultMessage="Chi phí mỗi lượt xem phiên LIVE trong 10 giây " /> },
    { value: 'live_duration', label: <FormattedMessage defaultMessage="Thời lượng phiên LIVE trung bình" /> },
    { value: 'live_follows', label: <FormattedMessage defaultMessage="Số lượt theo dõi trong phiên LIVE" /> },
    { value: 'sync_status', label: <FormattedMessage defaultMessage="Trạng thái đồng bộ" /> },
    { value: 'updated_at', label: <FormattedMessage defaultMessage="Thời gian cập nhật" /> },
    { value: 't_promotion_day_on', label: <FormattedMessage defaultMessage="Ngày khuyến mãi" /> },
    { value: 't_auto_budget_enabled', label: <FormattedMessage defaultMessage="Tự động tăng ngân sách" /> },
    { value: 'ads_advertiser_name', label: <FormattedMessage defaultMessage="Tài khoản quảng cáo" /> },
]