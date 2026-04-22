import gql from "graphql-tag";

export default gql`
    query cfGetInvoiceTemplate($invoice_with_code: Int!, $provider_connected_id: Int!) {
        cfGetInvoiceTemplate(invoice_with_code: $invoice_with_code, provider_connected_id: $provider_connected_id) {
            message
            success
            data {
                id
                name
                series
            }
        }
    }
`;
