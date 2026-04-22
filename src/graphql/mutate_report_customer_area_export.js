import gql from "graphql-tag";

export default gql`
    mutation report_customer_area_export($from: Int!, $type: String!, $channel_code: String, $page: Int, $pageSize: Int) {
        report_customer_area_export(from: $from, type: $type, channel_code: $channel_code, page: $page, pageSize: $pageSize) {
            data
            message
            success
        }
    }
`