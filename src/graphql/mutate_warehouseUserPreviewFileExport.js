import gql from "graphql-tag";

export default gql`
    mutation warehouseUserPreviewFileExport(
        $bill_type: String!
        $product_type: Int!
        $url: String!
        $sme_brand_id: Int
        $product_variant_status: String!
        $is_demand_expired_date: Boolean
        $sme_warehouse_id: Int
    ) {
        warehouseUserPreviewFileExport(
            bill_type: $bill_type
            product_type: $product_type
            url: $url
            sme_brand_id: $sme_brand_id
            product_variant_status: $product_variant_status
            is_demand_expired_date: $is_demand_expired_date
            sme_warehouse_id: $sme_warehouse_id
        ) {
            success
            message
            data {
                message
                success
                total
                totalSuccess
                errors {
                    index
                    message
                    sku
                }
                variants {
                    expiredDate
                    id
                    lotSerial
                    manufactureDate
                    note
                    quantity
                }
            }
        }
    }
`;
