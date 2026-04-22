import gql from 'graphql-tag';

export default gql`
query coGiftGetCampaign($filters: GetGiftCampaignInput, $page: Int!, $per_page: Int!) {
  coGiftGetCampaign(filters: $filters, page: $page, per_page: $per_page) {
    act_add_gift_type
    act_is_multiple
    act_same_reward
    act_type
    apply_type
    check_stock
    cond_by_item
    cond_connector_channel_code
    cond_end_date
    cond_max_price
    cond_min_price
    cond_start_date
    cond_store_id
    created_at
    id
    name
    priority
    sme_id
    status
    updated_at
  }
}
`;
