import gql from "graphql-tag";

export default gql`
  query crmGetOrdersByUnified($per_page: Int!, $page: Int, $unified_id: Int!) {
    crmGetOrdersByUnified(per_page: $per_page, page: $page, unified_id: $unified_id) {
        data {
            connector_channel_code
            count_variant
            created_at
            crm_customer_id
            id
            order_at
            product_image
            ref_id
            sc_order_id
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
