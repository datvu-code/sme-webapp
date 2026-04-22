import gql from 'graphql-tag';

export default gql`
    mutation vrRetryVerifyObject($verify_report_object_ids: [Int!]!) {
        vrRetryVerifyObject(
            verify_report_object_ids: $verify_report_object_ids
        ) {
            response {
                message
                verify_report_object_id
                success
            }
            message
            success
        }
    }
`;
