import gql from "graphql-tag";

export default gql`
query warehouse_bill_export_histories($limit: Int, $offset: Int, $where: warehouse_bill_export_histories_bool_exp) {
  warehouse_bill_export_histories(limit: $limit, offset: $offset, where: $where, order_by: {created_at: desc}) {
    created_at
    filter
    id
    path_download
    sme_id
    status
    total
    type
    updated_at
  }
  warehouse_bill_export_histories_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;
