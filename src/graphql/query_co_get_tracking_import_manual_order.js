import gql from 'graphql-tag';

export default gql`
query co_get_tracking_import_manual_order($id: Int!) {
  co_get_tracking_import_manual_order(id: $id) {
    total_job_success
    total_job_load
    total_job_fail
    importManualOrderErrors {
      message,
      ref_order_id
    }
  }
}
`