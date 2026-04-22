import gql from 'graphql-tag';

export default gql`
query vrGetLastOperationAnalysis($dim_report_date_id: Int!, $store_id: Int!, $type: String) {
  vrGetLastOperationAnalysis(dim_report_date_id: $dim_report_date_id, store_id: $store_id, type: $type) {
    message
    next_plan
    success
    this_plan
    data {
      backlog_issues
      created_at
      deleted_at
      dim_report_date_id
      id
      name
      next_plan
      perform_action
      solution
      store_id
      updated_at
    }
  }
}


`;
