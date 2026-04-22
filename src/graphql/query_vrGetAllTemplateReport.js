import gql from 'graphql-tag';

export default gql`
    query vrGetAllTemplateReport {
        vrGetAllTemplateReport {
            message
            success
            list_template {
                created_at
                id
                name
                sme_id
                stores
                updated_at
            }
        }
    }
`;
