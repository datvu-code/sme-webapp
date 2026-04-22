import gql from 'graphql-tag';

export default gql`
    mutation crmCreateSupport($unified_id: Int!, $list_type: [String], $content: String) {
        crmCreateSupport(unified_id: $unified_id, list_type: $list_type, content: $content) {
            message
            success            
        }
    }
`