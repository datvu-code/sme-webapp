import gql from "graphql-tag";

export default gql`
    mutation prvConnectProvider(
        $access_token: String
        $app_id: String
        $client_id: String
        $client_secret: String
        $provider_code: String!
        $shop_id: String
        $sme_brand_id: Int
        $tax_code: String
        $type: String
        $integrated_type: String
        $invoice_type: String
        $signature_type: String
        $providers_connected_id: Int
    ) {
        prvConnectProvider(
            access_token: $access_token
            app_id: $app_id
            client_id: $client_id
            client_secret: $client_secret
            provider_code: $provider_code
            shop_id: $shop_id
            sme_brand_id: $sme_brand_id
            tax_code: $tax_code
            type: $type
            integrated_type: $integrated_type
            invoice_type: $invoice_type
            signature_type: $signature_type
            providers_connected_id: $providers_connected_id
        ) {
            success
            message
            provider_connected {
                id
            }
        }
    }
`;
