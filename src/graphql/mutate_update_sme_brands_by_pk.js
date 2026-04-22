import gql from 'graphql-tag';

export default gql`
mutation update_sme_brands_by_pk($pk_columns: sme_brands_pk_columns_input!, $_set: sme_brands_set_input) {
    update_sme_brands_by_pk(pk_columns: $pk_columns, _set: $_set) {
        created_at
        id
        name
        sme_id
        updated_at
    }
}
`;