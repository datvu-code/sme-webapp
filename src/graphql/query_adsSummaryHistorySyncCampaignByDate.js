import gql from "graphql-tag";

export default gql`
  query adsSummaryHistorySyncCampaignByDate($time_range: TimeRangeInput) {
    adsSummaryHistorySyncCampaignByDate(time_range: $time_range) {
      total_campaign
      total_auto
      total_manual
      total_sync_slower
    }
  }
`;
