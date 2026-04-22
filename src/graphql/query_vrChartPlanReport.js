import gql from 'graphql-tag';

export default gql`
query vrChartPlanReport($chart_type: String!, $fact_plan_report_id: Int, $list_store_id: [Int!]!, $report_type: String) {
  vrChartPlanReport(chart_type: $chart_type, list_store_id: $list_store_id, fact_plan_report_id: $fact_plan_report_id, report_type: $report_type) {
    success
    message
    avg {
      from_date
      store_id
      connector_channel_code
      name
      to_date
      nmv
      net_order
      traffic
      conversion_rate
      aov
      gmv
      total_cost
      cancellation_rate
      gmv_rate
      gmv_video
      gmv_livestream
      gmv_product_list
      cost_booking_video_aff
      cost_booking_video_self_channel
      cost_ads
      cost_booking_livestream_aff
      cost_booking_livestream_self_channel
      cost_aff
      cost_marketing_solution
      cost_others
    }
    rows {
      to_date
      store_id
      connector_channel_code
      from_date
      name
      nmv
      net_order
      traffic
      conversion_rate
      aov
      gmv
      total_cost
      cancellation_rate
      gmv_rate
      gmv_video
      gmv_livestream
      gmv_product_list
      cost_booking_video_aff
      cost_booking_video_self_channel
      cost_ads
      cost_booking_livestream_aff
      cost_booking_livestream_self_channel
      cost_aff
      cost_marketing_solution
      cost_others
    }
  }
}


`;
