import gql from 'graphql-tag';

export default gql`
    mutation verify_report_export($verify_object: String!, $verify_report_id: Int, $store_id:[Int]) {
        verify_report_export(
            verify_object: $verify_object
            verify_report_id: $verify_report_id
            store_id: $store_id
        ) {
            link
            message
            success
        }
    }
`;
