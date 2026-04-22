import gql from "graphql-tag";

export default gql`
  query adsGetListRuleAdjustment(
    $page: Int
    $per_page: Int
    $search: AdsSearchRuleAdjustmentInput
  ) {
    adsGetListRuleAdjustment(
      page: $page
      per_page: $per_page
      search: $search
    ) {
      data {
        advertiser_id
        advertiser {
          name
        }
        campaign {
          id
          name
          ref_store_id
          ref_id
        }
        connector_channel_code
        created_at
        created_by
        group_auto_condition_status
        group_auto_init_status
        id
        name
        sme_id
        status
        updated_at
      }
      page
      per_page
      total
      message
      success
    }
  }
`;
