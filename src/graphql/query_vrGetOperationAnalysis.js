import gql from 'graphql-tag';

export default gql`
query vrGetOperationAnalysis($dim_report_date_id: Int!, $store_id: Int!) {
  vrGetOperationAnalysis(dim_report_date_id: $dim_report_date_id, store_id: $store_id) {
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
      perform_action
      solution
      store_id
      updated_at
      next_plan
    }
  }
}


`;
