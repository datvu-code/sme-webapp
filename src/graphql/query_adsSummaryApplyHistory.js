import gql from "graphql-tag";

export default gql`
  query adsSummaryApplyHistory($search: AdsSearchApplyHistoryInput) {
    adsSummaryApplyHistory(search: $search) {
      message
      success
      data {
        total_executions
        total_fail
        total_skip
        total_success
        total_disable_rule
      }
    }
  }
`;
