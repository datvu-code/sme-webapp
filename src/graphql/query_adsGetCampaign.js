import gql from "graphql-tag";

export default gql`
  query adsGetCampaign($campaign_id: Int!) {
    adsGetCampaign(campaign_id: $campaign_id) {
      message
      success
      data {
        campaign_type
        budget
        objective_type
        roas_value
        t_auto_budget_enabled
        t_budget_increase_percent
        t_increase_limit
        t_promotion_day_on
        t_pd_auto_schedule_enable
        t_schedule_end_time
        t_schedule_start_time
        t_schedule_type
        t_pd_roas_bid_multiplier
        t_pd_budget_increase_percent
        t_pd_increase_limit
        name
        id
        secondary_status
        store_id
        t_item_group_ids
        ref_id
        status
      }
    }
  }
`;
