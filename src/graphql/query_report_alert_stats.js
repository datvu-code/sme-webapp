import gql from 'graphql-tag';

export default gql`
    query report_alert_stats($alert_ids: [Int!], $range_time: [String!]) {
        report_alert_stats(alert_ids: $alert_ids, range_time: $range_time) {
            items {
                alert_id
                message_error
                link
                total_errors
                case_studies {
                    id
                    name
                    link
                    type
                }
                op_guide_lines {
                    id
                    name
                    link
                    type
                }
            }
        }
    }
`;