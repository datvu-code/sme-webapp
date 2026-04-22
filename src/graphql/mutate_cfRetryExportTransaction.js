import gql from 'graphql-tag';

export default gql`
    mutation cfRetryExportTransaction($id: Int!) {
        cfRetryExportTransaction(id: $id) {
            detail_error
            job_tracking_export
            message
            success
        }
    }
`;
