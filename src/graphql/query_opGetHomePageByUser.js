import gql from 'graphql-tag';

export default gql`
    query opGetHomePageByUser ($user_id: String) {
        opGetHomePageByUser (user_id: $user_id) {
            config
            created_at
            description
            id
            is_default
            is_template
            name
            sme_id
            updated_at
        }
    }
`;