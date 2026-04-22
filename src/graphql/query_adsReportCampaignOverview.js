import gql from "graphql-tag";

export default gql`
  query adsReportCampaignOverview(
    $search: AdsSearchCampaignInput
  ) {
    adsReportCampaignOverview(
      search: $search
    ) {
      message
      success
      data {
        acos { current previous delta delta_percent diff_day trend }
        cir { current previous delta delta_percent diff_day trend }
        cost { current previous delta delta_percent diff_day trend }
        cost_per_order { current previous delta delta_percent diff_day trend }
        gross_revenue { current previous delta delta_percent diff_day trend }
        orders { current previous delta delta_percent diff_day trend }
        roi { current previous delta delta_percent diff_day trend }
        live_views { current previous delta delta_percent diff_day trend }
      }
    }
  }
`;
