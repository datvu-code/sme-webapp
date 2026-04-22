import gql from 'graphql-tag';

export default gql`
    query cfGetJobTransactionTrackingExport($page: Int!, $per_page: Int!) {
        cfGetJobTransactionTrackingExport(page: $page, per_page: $per_page) {
            total
            job_tracking_export {
                amount
                created_at
                file_name
                id
                link_file_export
                language
                total_record
                sme_id
                status
                time_from
                time_to
                transaction_time
                transaction_type
                updated_at
                list_store {
                    connector_channel_code
                    id
                    name
                }
            }
        }
    }
`;
