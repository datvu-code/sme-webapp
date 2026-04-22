import gql from 'graphql-tag';

export default gql`
    mutation MyMutation(
        $address: String
        $code: String!
        $id: Int!
        $isDefault: Boolean
        $name: String!
        $phone: String
    ) {
        updateSupplier(
            id: $id
            address: $address
            code: $code
            isDefault: $isDefault
            name: $name
            phone: $phone
        ) {
            id
            message
            success
        }
    }
`;
