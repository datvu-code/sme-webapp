import gql from "graphql-tag";

export default gql`
  query crmGetReturnOrdersByUnified($per_page: Int!, $page: Int, $unified_id: Int!) {
    crmGetReturnOrdersByUnified(per_page: $per_page, page: $page, unified_id: $unified_id) {
        data {
            count_variant
            created_at
            crm_customer_id
            sc_order_id
            id
            product_image
            return_at
            return_ref_id
            ref_order_id
            sme_id
            status
            store_id
            total_paid
            updated_at
        }
        total
    }
  }
`;
