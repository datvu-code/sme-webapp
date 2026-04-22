import gql from "graphql-tag";

export default gql`
  query crmGetProductsByUnified($per_page: Int!, $page: Int, $unified_id: Int!) {
    crmGetProductsByUnified(per_page: $per_page, page: $page, unified_id: $unified_id) {
        data {
            count_order
            count_purchased
            created_at
            id
            sme_id
            sme_product_id            
            sme_product_name
            sme_variant_id
            sme_variant_name
            last_order_at
            total_paid
            total_return_paid
            count_returned
            updated_at
        }
        total
    }
  }
`;
