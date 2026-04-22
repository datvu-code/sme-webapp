import gql from "graphql-tag";

export default gql`
    query cfInputInvoiceSettings {
        cfInputInvoiceSettings {
            buyer_bank_account
            buyer_email
            buyer_name
            buyer_tax
            buyer_unit_address
            buyer_unit_name
            is_verified
            created_at
            date_type
            deleted_at
            id
            is_auto
            order_status
            provider_connected_id
            sme_id
            updated_at
        }
    }
`;
