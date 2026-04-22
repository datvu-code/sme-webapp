import gql from 'graphql-tag';

export default gql`
    mutation crmSaveCustomerTagsUnified($tags: [CustomerTagUnified] = {}, $list_customer_unified_id: [Int], $action_type: Int) {
        crmSaveCustomerTagsUnified(tags: $tags, list_customer_unified_id: $list_customer_unified_id, action_type: $action_type) {
            message
            success            
        }
    }
`