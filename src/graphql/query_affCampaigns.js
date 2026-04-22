import gql from "graphql-tag";

export default gql`
  query affCampaigns(
    $page: Int
    $pageSize: Int
    $storeId: String
    $channelId: String
    $startDate: Int
    $endDate: Int
    $search: String
    $status: String
  ) {
    affCampaigns(
      page: $page
      pageSize: $pageSize
      storeId: $storeId
      channelId: $channelId
      startDate: $startDate
      endDate: $endDate
      search: $search
      status: $status
    ) {
      data {
        total
        pageSize
        page
        items {
          endDate
          name
          status
          startDate
          storeId
          channelId
          campaignType
          id
          campaignItemsCount
        }
      }
      success
      message
    }
  }
`;
