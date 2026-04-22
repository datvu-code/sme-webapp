import gql from 'graphql-tag';

export default gql`
    mutation crmRetryMergeCustomerToUnified($history_id: Int!, $merge_by: String) {
        crmRetryMergeCustomerToUnified(history_id: $history_id, merge_by: $merge_by) {            
            message
            success            
        }
    }
`