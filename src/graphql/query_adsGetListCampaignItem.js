import gql from "graphql-tag";

export default gql`
  query adsGetListCampaignItem(
    $page: Int
    $per_page: Int
    $search: AdsSearchCampaignItemInput
  ) {
    adsGetListCampaignItem(
      page: $page
      per_page: $per_page
      search: $search
    ) {
      message
      success
      data {
        item_id
        item_name
        item_url
        cost
        net_cost
        spend
        gross_revenue
        roi
        acos
        cir
        orders
        conversion
        conversion_rate
        cost_per_order
        cost_per_conversion
        impressions
        gross_impressions
        clicks
        ctr
        cpc
        cpm
        live_views
        ten_second_live_views
        live_follows
        live_duration
        cost_per_live_view
        cost_per_10_second_live_view
        all_shops_orders
        all_shops_gross_revenue
        all_shops_roi
        all_shops_cost_per_order
        ads_campaign_id
        ads_advertiser_id
        ref_campaign_id
        ref_advertiser_id
        connector_channel_code
        bid_type
        roas_bid
        target_roi_budget
        max_delivery_budget
        tt_account_name
        tt_account_profile_image_url
        report_date
        sme_id
        status_live
        inventory_status
        release_time
        live_launched_time
        item_status
      }
      page
      per_page
      total
    }
  }
`;
