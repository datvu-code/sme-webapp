import gql from "graphql-tag";

export default gql`
    mutation cfUpsertInputInvoiceSetting($input: CfUpsertInputInvoiceSettingInput!) {
        cfUpsertInputInvoiceSetting(input: $input) {
            message
            success
        }
    }
`;
