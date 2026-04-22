import gql from "graphql-tag";

export default gql`
  query adsGetListApplyHistory(
    $page: Int
    $per_page: Int
    $search: AdsSearchApplyHistoryInput
  ) {
    adsGetListApplyHistory(page: $page, per_page: $per_page, search: $search) {
      data {
        auto_config_rule_id
        rule_name
        group_name
        campaign_name
        apply_time
        connector_channel_code
        apply_status
        change_data
        campaign_id
        disable_rule
      }
      message
      page
      per_page
      success
      total
    }
  }
`;
