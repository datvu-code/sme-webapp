import gql from "graphql-tag";

export default gql`
  query affCampaignStatusCount(
    $channelId: String
    $search: String
    $storeId: String
    $startDate: Int
    $endDate: Int
  ) {
    affCampaignStatusCount(
      channelId: $channelId
      search: $search
      storeId: $storeId
      startDate: $startDate
      endDate: $endDate
    ) {
      data {
        pending
        active
        all
        completed
      }
      success
      message
    }
  }
`;
