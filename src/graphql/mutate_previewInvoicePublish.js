import gql from "graphql-tag";

export default gql`
    mutation previewInvoicePublish($finance_order_id: Int!, $is_root: Int) {
        previewInvoicePublish(finance_order_id: $finance_order_id, is_root: $is_root) {
            data
            message
            success
        }
    }
`;
