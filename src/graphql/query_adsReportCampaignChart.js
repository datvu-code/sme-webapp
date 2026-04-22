import gql from "graphql-tag";

export default gql`
  query adsReportCampaignChart(
    $search: AdsSearchCampaignInput
  ) {
    adsReportCampaignChart(
      search: $search
    ) {
      message
      success
      data {
        acos 
        cir 
        cost 
        cost_per_order 
        gross_revenue 
        orders 
        roi 
        label
        live_views
      }
    }
  }
`;
