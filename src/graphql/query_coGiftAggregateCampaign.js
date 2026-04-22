import gql from 'graphql-tag';

export default gql`
query coGiftAggregateCampaign($filters: GetGiftCampaignInput) {
  coGiftAggregateCampaign(filters: $filters) {
    count_finished,
    count_ongoing,
    count_upcoming,
    total,
  }
}
`;
