import gql from "graphql-tag";

export default gql`
query adsGetListCampaign(
  $page: Int
  $per_page: Int
  $search: AdsSearchCampaignInput
) {
  adsGetListCampaign(
    page: $page
    per_page: $per_page
    search: $search
  ) {
    data {
      adsAdvertiser { ref_id id name }
      autoConfigRule { name id }
      ads_advertiser_id
      bidding_method
      budget
      budget_mode
      budget_optimize_on
      campaign_type
      connector_channel_code
      created_at
      id
      identity_id
      last_info_sync_status
      last_status_sync_status
      last_message_error_info_sync
      last_message_error_status_sync
      secondary_status
      name
      objective_type
      ref_id
      ref_store_id
      roas_value
      sme_id
      status
      store_authorized_bc_id
      sync_status
      sum_ads_report_campaigns_daily {
        all_shops_gross_revenue
        all_shops_roi
        all_shops_orders
        all_shops_cost_per_order
        acos
        cir
        connector_channel_code
        cost
        cost_per_10_second_live_view
        cost_per_conversion
        cost_per_live_view
        cost_per_order
        cpc
        cpm
        ctr
        gross_impressions
        gross_revenue
        impressions
        item_id
        live_follows
        live_views
        live_duration
        max_delivery_budget
        net_cost
        orders
        ref_advertiser_id
        ref_campaign_id
        report_date
        roas_bid
        roi
        sme_id
        spend
        target_roi_budget
        ten_second_live_views
      }
      t_auto_budget_enabled
      t_budget_increase_percent
      t_deep_bid_type
      t_increase_limit
      t_item_group_ids
      t_item_list
      t_pd_adjusted_roas_bid
      t_pd_auto_schedule_enable
      t_pd_budget_increase_percent
      t_pd_custom_schedule_list
      t_pd_increase_limit
      t_pd_roas_bid_multiplier
      t_product_type
      t_promotion_day_on
      t_schedule_end_time
      t_schedule_goal
      t_schedule_start_time
      t_schedule_type
      tt_account_name
      tt_account_profile_image_url
      updated_at
    }
    message
    page
    per_page
    success
    total
  }
}
`;
