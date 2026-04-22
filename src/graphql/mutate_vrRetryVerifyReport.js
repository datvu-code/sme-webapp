import gql from "graphql-tag";

export default gql`
    mutation vrRetryVerifyReport($verify_report_id: Int!) {
        vrRetryVerifyReport(verify_report_id: $verify_report_id) {
            message
            success
        }
    }
`;
