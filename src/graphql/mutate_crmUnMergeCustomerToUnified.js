import gql from 'graphql-tag';

export default gql`
    mutation crmUnMergeCustomerToUnified($unified_id: Int!, $list_customer_id: [Int], $merge_by: String) {
        crmUnMergeCustomerToUnified(
            unified_id: $unified_id, 
            list_customer_id: $list_customer_id,  
            merge_by: $merge_by
        ) {
            message
            success            
        }
    }
`