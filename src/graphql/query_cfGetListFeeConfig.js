import gql from "graphql-tag";

export default gql`
    query cfGetListFeeConfig(
        $store_id: Int!
    ) {
        cfGetListFeeConfig(
            store_id: $store_id
        ) {
            message
            success
            total
            data {
                connector_channel_code
                created_at
                deleted_at
                fee_code
                fee_name
                formula_type
                from_date
                is_active
                sme_id
                store_id
                to_date
                updated_at
                username_created
                value
            }
        }
    }
`;
