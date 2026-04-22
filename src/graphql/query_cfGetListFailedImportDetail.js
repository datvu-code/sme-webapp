import gql from "graphql-tag";

export default gql`
    query cfGetListFailedImportDetail(
        $settImportHistoryId: Int!
        $perPage: Int!
        $page: Int!
    ) {
        cfGetListFailedImportDetail(
            sett_import_history_id: $settImportHistoryId
            per_page: $perPage
            page: $page
        ) {
            success
            message
            metadata {
                current_page
                last_page
                per_page
                total
            }
            data {
                adjustment_amount
                adjustment_date
                adjustment_reason
                content_xtra_service_fee
                created_at
                freeship_xtra_plus_fee
                id
                infrastructure_fee
                is_adjustment
                mega_live_service_fee
                order_ref_id
                piship_fee
                sett_import_history_id
                shipping_discount_service_fee
                sme_id
                store_id
                updated_at
                voucher_extra_service_manual_fee
            }
        }
    }
`;
