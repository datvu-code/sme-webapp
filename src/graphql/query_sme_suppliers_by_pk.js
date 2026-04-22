import gql from 'graphql-tag';

export default gql`
    query sme_suppliers_by_pk($id: Int!) {
        sme_suppliers_by_pk(id: $id) {
            address
            code
            created_at
            id
            is_default
            name
            phone
            sme_id
            updated_at
        }
    }
`;
